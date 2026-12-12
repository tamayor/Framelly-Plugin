#!/usr/bin/env python3
"""Generates the "Stat Pop" preset for Framelly.

Look (2026-12-12, WA-261130 04 CPF): a key number over the talking head, in three lines:
  label  (the subtitle text, white Poppins Light: what the number IS, e.g. "FRS increase in recent years")
  NUMBER (big DM Serif Display in the accent colour, counts From -> To, landing on the spoken word)
  unit   (white Poppins Light, e.g. "a year")
on an optional soft dark shade at the bottom of the frame so it reads over any shot.

Nodes: Template (Text+, the label; Framelly fills it with the subtitle text), Number (Text+, StyledText is an
expression that formats the count from the Template's controls), Unit (Text+, text = Template "Unit Text"),
XfL / XfN / XfU (Transforms for the fade-rise and the pop), ShadeBG + ShadeMask, Merge chain, MediaOut1.
Every control lives on the Template (Text page), so the Inspector shows one tool:
  Label At, Number From / To, Prefix, Suffix, Decimals, Count At, Count Frames, End Scale (number scale after the
  count: < 1 shrinks it, e.g. a value losing worth), Unit Text, Unit At, Number Gap, Unit Gap, Shade, Number Size,
  Unit Size, Number Color.
Frames are clip-relative. Set them per clip after place with a Resolve script:
  comp.FindTool("Template").SetInput("NumTo", 521000) ... (write only).
Usage: gen-stat-pop.py OUT.comp [--accent #DA3558]
"""
import argparse

ap = argparse.ArgumentParser()
ap.add_argument('out')
ap.add_argument('--accent', default='#DA3558')
args = ap.parse_args()
hx = args.accent.lstrip('#')
AR, AG, AB = (int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lua(s):
    return s.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')


GET = r"""local T = Template
local function num(v, d) v = tonumber(v); if v == nil then return d end return v end
local function str(v) if type(v) ~= "string" then v = v and v.Value or "" end return tostring(v or "") end
local rel = time - comp.RenderStart
local function ease(p) p = math.min(1, math.max(0, p)); return 1 - (1 - p) ^ 3 end
local function back(p) p = math.min(1, math.max(0, p)); local c = 1.7; local q = p - 1; return 1 + (c + 1) * q * q * q + c * q * q end
"""

NUMBER_TEXT = ': ' + GET + r"""local a, d = num(T.CountAt, 0), math.max(1, num(T.CountFrames, 20))
local f0, f1 = num(T.NumFrom, 0), num(T.NumTo, 0)
local v = f0 + (f1 - f0) * ease((rel - a) / d)
local dec = math.max(0, math.floor(num(T.Decimals, 0)))
local s = string.format("%." .. dec .. "f", v)
local sign, int, frac = s:match("^(-?)(%d+)(.*)$")
if int then
  int = int:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", "")
  s = sign .. int .. frac
end
return Text(str(T.Prefix) .. s .. str(T.Suffix))"""

UNIT_TEXT = ': local v = Template.UnitText; if type(v) ~= "string" then v = v and v.Value or "" end return Text(tostring(v or ""))'

# label: fades and rises in at Label At
XFL_CENTER = ': ' + GET + 'local p = ease((rel - num(T.LabelAt, 0)) / 7)\nreturn Point(0.5, 0.5 - 0.012 * (1 - p))'
MERGE_L = ': ' + GET + 'return ease((rel - num(T.LabelAt, 0)) / 7)'
# number: pops (back ease) 2 f before Count At, then scales to End Scale over the count
XFN_SIZE = ': ' + GET + r"""local a, d = num(T.CountAt, 0), math.max(1, num(T.CountFrames, 20))
local s = back((rel - a + 2) / 10)
local e = 1 + (num(T.EndScale, 1) - 1) * ease((rel - a) / d)
return math.max(0, s * e)"""
MERGE_N = ': ' + GET + 'return math.min(1, 2 * ease((rel - num(T.CountAt, 0) + 2) / 6))'
XFU_CENTER = ': ' + GET + 'local p = ease((rel - num(T.UnitAt, 0)) / 7)\nreturn Point(0.5, 0.5 - 0.012 * (1 - p))'
MERGE_U = ': ' + GET + 'local u = T.UnitText; if type(u) ~= "string" then u = u and u.Value or "" end\nif tostring(u or "") == "" then return 0 end\nreturn ease((rel - num(T.UnitAt, 0)) / 7)'
MERGE_S = ': ' + GET + 'return num(T.Shade, 0.6) * ease(rel / 8)'
# Number / Unit follow the Template's Center, offset by the gaps (frame heights)
NUM_CENTER = ': return Point(Template.Center.X, Template.Center.Y - (tonumber(Template.NumberGap) or 0.062))'
UNIT_CENTER = ': return Point(Template.Center.X, Template.Center.Y - (tonumber(Template.NumberGap) or 0.062) - (tonumber(Template.UnitGap) or 0.058))'


def ctl(id_, name, kind, default, status, lo=0, hi=1, scale=1, integer=False):
    if kind == 'text':
        return (f'{id_} = {{ LINKS_Name = "{name}", LINKID_DataType = "Text", INPID_InputControl = "TextEditControl", TEC_Lines = 1, '
                f'ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "{status}", }}, ')
    return (f'{id_} = {{ LINKS_Name = "{name}", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", '
            f'{"INP_Integer = true, " if integer else ""}INP_Default = {default}, INP_MinAllowed = {lo}, INP_MaxAllowed = {hi}, '
            f'INP_MinScale = {lo}, INP_MaxScale = {scale}, ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "{status}", }}, ')


CTL = [
    ('LabelAt', 'Label At', 'num', 0, 'Frame (from the clip start) the label comes in', 0, 10000, 120, True),
    ('NumFrom', 'Number From', 'num', 0, 'Count starts at this value', -1e9, 1e9, 1000000),
    ('NumTo', 'Number To', 'num', 800000, 'Count lands on this value', -1e9, 1e9, 1000000),
    ('Prefix', 'Prefix', 'text', '', 'Text before the number, e.g. $'),
    ('Suffix', 'Suffix', 'text', '', 'Text after the number, e.g. % or ?'),
    ('Decimals', 'Decimals', 'num', 0, 'Digits after the point', 0, 4, 4, True),
    ('CountAt', 'Count At', 'num', 10, 'Frame (from the clip start) the number pops in and starts counting', 0, 10000, 120, True),
    ('CountFrames', 'Count Frames', 'num', 20, 'Frames the count takes (lands on the spoken number)', 1, 1000, 60, True),
    ('EndScale', 'End Scale', 'num', 1, 'Number size after the count (below 1 shrinks it)', 0.2, 2, 2),
    ('UnitText', 'Unit Text', 'text', '', 'Line under the number, e.g. a year (empty = none)'),
    ('UnitAt', 'Unit At', 'num', 20, 'Frame (from the clip start) the unit line comes in', 0, 10000, 120, True),
    ('NumberGap', 'Number Gap', 'num', 0.062, 'Distance from the label down to the number (frame heights)', 0, 0.5, 0.2),
    ('UnitGap', 'Unit Gap', 'num', 0.058, 'Distance from the number down to the unit line', 0, 0.5, 0.2),
    ('NumberSize', 'Number Size', 'num', 0.21, 'Size of the number', 0.01, 0.5, 0.3),
    ('UnitSize', 'Unit Size', 'num', 0.042, 'Size of the unit line', 0.005, 0.2, 0.1),
    ('Shade', 'Shade', 'num', 0, 'Dark shade at the bottom of the frame (0 = off)', 0, 1, 1),
]
uc = ''.join(ctl(c[0], c[1], c[2], c[3], c[4], *c[5:]) for c in CTL) + ''.join([
    'NumRed = { LINKS_Name = "Number Color", LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 8, IC_ControlID = 0, '
    f'INP_Default = {AR:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
    f'NumGreen = {{ LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 8, IC_ControlID = 1, INP_Default = {AG:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
    f'NumBlue = {{ LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 8, IC_ControlID = 2, INP_Default = {AB:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
])
vals = '\n'.join(f'\t\t\t\t{c[0]} = Input {{ Value = {repr(c[3]) if c[2] != "text" else chr(34) + c[3] + chr(34)}, }},' for c in CTL)
SHADOW = '''				Enabled3 = Input { Value = 1, },
				Softness3 = Input { Value = 1, },
				SoftnessX3 = Input { Value = 10, },
				SoftnessY3 = Input { Value = 10, },
				Red3 = Input { Value = 0, },
				Green3 = Input { Value = 0, },
				Blue3 = Input { Value = 0, },
				Opacity3 = Input { Value = 0.55, },
				Offset3 = Input { Value = { 0.002, -0.004 }, },'''


def textplus(name, pos, text_input, font, style, size_input, color, center_input, extra=''):
    return f'''		{name} = TextPlus {{
			CtrlWZoom = false,
			Inputs = {{
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				{text_input}
				Font = Input {{ Value = "{font}", }},
				Style = Input {{ Value = "{style}", }},
				{size_input}
				{center_input}
{color}
{SHADOW}
				VerticalJustificationNew = Input {{ Value = 3, }},
				HorizontalJustificationNew = Input {{ Value = 3, }},{extra}
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ {pos} }} }},
		}},
'''


WHITE = '\t\t\t\tRed1 = Input { Value = 1, },\n\t\t\t\tGreen1 = Input { Value = 1, },\n\t\t\t\tBlue1 = Input { Value = 1, },'
ACC = '\t\t\t\tRed1 = Input { Value = %.4f, Expression = "Template.NumRed", },\n\t\t\t\tGreen1 = Input { Value = %.4f, Expression = "Template.NumGreen", },\n\t\t\t\tBlue1 = Input { Value = %.4f, Expression = "Template.NumBlue", },' % (AR, AG, AB)

template = f'''		Template = TextPlus {{
			CtrlWZoom = false,
			Inputs = {{
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				SelectElement = Input {{ Value = 1, }},
				Select = Input {{ Value = 1, }},
				StyledText = Input {{ Value = "FRS increase in recent years", }},
				Font = Input {{ Value = "Poppins", }},
				Style = Input {{ Value = "Light", }},
				Size = Input {{ Value = 0.055, }},
				Center = Input {{ Value = {{ 0.5, 0.36 }}, }},
{vals}
				NumRed = Input {{ Value = {AR:.4f}, }},
				NumGreen = Input {{ Value = {AG:.4f}, }},
				NumBlue = Input {{ Value = {AB:.4f}, }},
{WHITE}
{SHADOW}
				VerticalJustificationNew = Input {{ Value = 3, }},
				HorizontalJustificationNew = Input {{ Value = 3, }}
			}},
			UserControls = ordered() {{ {uc}}},
			ViewInfo = OperatorInfo {{ Pos = {{ 0, 0 }} }},
			Version = 1
		}},
'''
number = textplus('Number', '0, 66', f'StyledText = Input {{ Value = "$800,000", Expression = "{lua(NUMBER_TEXT)}", }},',
                  'DM Serif Display', 'Regular', 'Size = Input { Value = 0.21, Expression = "Template.NumberSize", },', ACC,
                  f'Center = Input {{ Value = {{ 0.5, 0.298 }}, Expression = "{lua(NUM_CENTER)}", }},')
unit = textplus('Unit', '0, 132', f'StyledText = Input {{ Value = "a year", Expression = "{lua(UNIT_TEXT)}", }},',
                'Poppins', 'Light', 'Size = Input { Value = 0.042, Expression = "Template.UnitSize", },', WHITE,
                f'Center = Input {{ Value = {{ 0.5, 0.24 }}, Expression = "{lua(UNIT_CENTER)}", }},')


def xf(name, src, pos, extra):
    return f'''		{name} = Transform {{
			CtrlWZoom = false,
			Inputs = {{
				Input = Input {{ SourceOp = "{src}", Source = "Output", }},
				{extra}
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ {pos} }} }},
		}},
'''


def merge(name, bg, fg, pos, blend):
    return f'''		{name} = Merge {{
			CtrlWZoom = false,
			Inputs = {{
				Background = Input {{ SourceOp = "{bg}", Source = "Output", }},
				Foreground = Input {{ SourceOp = "{fg}", Source = "Output", }},
				Blend = Input {{ Value = 1, Expression = "{lua(blend)}", }},
				PerformDepthMerge = Input {{ Value = 0, }},
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ {pos} }} }},
		}},
'''


tools = (template + number + unit
         + xf('XfL', 'Template', '110, 0', f'Center = Input {{ Value = {{ 0.5, 0.5 }}, Expression = "{lua(XFL_CENTER)}", }},')
         # pivot on the number's own centre so it pops in place
         + xf('XfN', 'Number', '110, 66', f'Size = Input {{ Value = 1, Expression = "{lua(XFN_SIZE)}", }},\n\t\t\t\tPivot = Input {{ Value = {{ 0.5, 0.298 }}, Expression = "{lua(NUM_CENTER)}", }},')
         + xf('XfU', 'Unit', '110, 132', f'Center = Input {{ Value = {{ 0.5, 0.5 }}, Expression = "{lua(XFU_CENTER)}", }},')
         + '''		ShadeMask = RectangleMask {
			CtrlWZoom = false,
			Inputs = {
				Filter = Input { Value = FuID { "Fast Gaussian" }, },
				SoftEdge = Input { Value = 0.3, },
				MaskWidth = Input { Value = 1080, },
				MaskHeight = Input { Value = 1920, },
				PixelAspect = Input { Value = { 1, 1 }, },
				UseFrameFormatSettings = Input { Value = 1, },
				ClippingMode = Input { Value = FuID { "None" }, },
				Center = Input { Value = { 0.5, -0.05 }, },
				Width = Input { Value = 2, },
				Height = Input { Value = 0.95, },
			},
			ViewInfo = OperatorInfo { Pos = { 220, -66 } },
		},
		ShadeBG = Background {
			CtrlWZoom = false,
			Inputs = {
				EffectMask = Input { SourceOp = "ShadeMask", Source = "Mask", },
				GlobalOut = Input { Value = 59, },
				Width = Input { Value = 1080, },
				Height = Input { Value = 1920, },
				UseFrameFormatSettings = Input { Value = 1, },
				TopLeftRed = Input { Value = 0, },
				TopLeftGreen = Input { Value = 0, },
				TopLeftBlue = Input { Value = 0, },
				TopLeftAlpha = Input { Value = 1, },
			},
			ViewInfo = OperatorInfo { Pos = { 330, -66 } },
		},
		Clear = Background {
			CtrlWZoom = false,
			Inputs = {
				GlobalOut = Input { Value = 59, },
				Width = Input { Value = 1080, },
				Height = Input { Value = 1920, },
				UseFrameFormatSettings = Input { Value = 1, },
				TopLeftAlpha = Input { Value = 0, },
			},
			ViewInfo = OperatorInfo { Pos = { 330, -132 } },
		},
'''
         + merge('MergeS', 'Clear', 'ShadeBG', '440, -66', MERGE_S)
         + merge('MergeL', 'MergeS', 'XfL', '440, 0', MERGE_L)
         + merge('MergeN', 'MergeL', 'XfN', '440, 66', MERGE_N)
         + merge('MergeU', 'MergeN', 'XfU', '440, 132', MERGE_U)
         + '''		MediaOut1 = Saver {
			CtrlWZoom = false,
			Inputs = {
				Index = Input { Value = "0", },
				Input = Input { SourceOp = "MergeU", Source = "Output", }
			},
			ViewInfo = OperatorInfo { Pos = { 550, 132 } },
		}
''')

comp = f'''Composition {{
	CurrentTime = 30,
	RenderRange = {{ 0, 59 }},
	GlobalRange = {{ 0, 59 }},
	CurrentID = 30,
	HiQ = true,
	PlaybackUpdateMode = 0,
	StereoMode = false,
	Version = "DaVinci Resolve Studio 21.1.2.0010",
	SavedOutputs = 0,
	HeldTools = 0,
	DisabledTools = 0,
	LockedTools = 0,
	AudioOffset = 0,
	Resumable = true,
	OutputClips = {{
	}},
	CustomData = {{ TEMPLATE_ID = "Text+" }},
	Tools = {{
{tools}	}},
	Frames = {{
	}},
	Prefs = {{
		Comp = {{
			FrameFormat = {{
				Width = 1080,
				Height = 1920,
				Rate = 25,
				GuideRatio = 1.77777777777778,
				DepthFull = 3,
				DepthPreview = 3,
				DepthInteractive = 3,
			}},
			Unsorted = {{
				GlobalEnd = 59
			}},
		}}
	}},
}}
'''
open(args.out, 'w').write(comp)
print('wrote', args.out, len(comp), 'bytes')
