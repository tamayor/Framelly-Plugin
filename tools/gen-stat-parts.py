#!/usr/bin/env python3
"""Generates the two stackable Framelly presets that replace Stat Pop's single comp (2026-12-12, WA-261130 04):
  "Stat Label"  white Poppins Light Text+ that fades and rises in at the clip start (In At), (pure text, no
                shade or overlay; 12-12 owner call). Used for the label above a number
                and for the unit line under it (set its Size smaller).
  "Count Pop"   the number, white on a rounded accent box (Text+ Shading element 4 on the Template: turn it
                off or recolour it in the Inspector; 12-12 owner call). The clip's own text IS the target ("$800,000?", "3.5%", "$1,262"): prefix, digits,
                decimals and suffix are read from it, and the shown text counts Number From -> that value from
                Count At over Count Frames with a back-ease pop. The visible Number node follows the Template's
                Font, Style, Size, Colour and Center, so the Inspector edits it like a normal Text+.
Each element is its own clip, stacked on the timeline (label V n, number V n+1, unit V n+2), each starting when it
comes in. Frames are clip-relative. Usage: gen-stat-parts.py OUTDIR [--accent #DA3558]
"""
import argparse, os

ap = argparse.ArgumentParser()
ap.add_argument('outdir')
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

def ctl(id_, name, kind, default, status, lo=0, hi=1, scale=1, integer=False):
    if kind == 'text':
        return (f'{id_} = {{ LINKS_Name = "{name}", LINKID_DataType = "Text", INPID_InputControl = "TextEditControl", TEC_Lines = 1, '
                f'ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "{status}", }}, ')
    return (f'{id_} = {{ LINKS_Name = "{name}", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", '
            f'{"INP_Integer = true, " if integer else ""}INP_Default = {default}, INP_MinAllowed = {lo}, INP_MaxAllowed = {hi}, '
            f'INP_MinScale = {lo}, INP_MaxScale = {scale}, ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "{status}", }}, ')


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



COUNT_TEXT = ': ' + GET + r"""local txt = str(T.StyledText)
local pre, n, suf = txt:match("^(.-)(%d[%d,]*%.?%d*)(.*)$")
if not n then return Text(txt) end
local dec = #(n:match("%.(%d+)$") or "")
local f1 = tonumber((n:gsub(",", ""))) or 0
local f0 = num(T.NumFrom, 0)
local a, d = num(T.CountAt, 0), math.max(1, num(T.CountFrames, 20))
local v = f0 + (f1 - f0) * ease((rel - a) / d)
local s = string.format("%." .. dec .. "f", v)
local sign, int, frac = s:match("^(-?)(%d+)(.*)$")
if int and n:find(",") then
  int = int:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", "")
  s = sign .. int .. frac
end
return Text(pre .. s .. suf)"""
XFN_SIZE = ': ' + GET + r"""local a, d = num(T.CountAt, 0), math.max(1, num(T.CountFrames, 20))
local s = back((rel - a + 2) / 10)
local e = 1 + (num(T.EndScale, 1) - 1) * ease((rel - a) / d)
return math.max(0, s * e)"""
MERGE_N = ': ' + GET + 'return math.min(1, 2 * ease((rel - num(T.CountAt, 0) + 2) / 6))'
XFL_CENTER = ': ' + GET + 'local p = ease((rel - num(T.InAt, 0)) / 7)\nreturn Point(0.5, 0.5 - 0.012 * (1 - p))'
MERGE_L = ': ' + GET + 'return ease((rel - num(T.InAt, 0)) / 7)'
MERGE_S = ': ' + GET + 'return num(T.Shade, 0) * ease((rel - num(T.InAt, 0)) / 8)'

WHITE = '\t\t\t\tRed1 = Input { Value = 1, },\n\t\t\t\tGreen1 = Input { Value = 1, },\n\t\t\t\tBlue1 = Input { Value = 1, },'
ACC = f'\t\t\t\tRed1 = Input {{ Value = {AR:.4f}, }},\n\t\t\t\tGreen1 = Input {{ Value = {AG:.4f}, }},\n\t\t\t\tBlue1 = Input {{ Value = {AB:.4f}, }},'
BOXV = dict(Enabled4=1, ElementShape4=2, Level4=1, Round4=0.3, ExtendHorizontal4=0.06, ExtendVertical4=-0.035, Red4=AR, Green4=AG, Blue4=AB, Opacity4=1)
BOX_T = '\n'.join(f'\t\t\t\t{k} = Input {{ Value = {v:.4f}, }},' for k, v in BOXV.items())
BOX_N = '\n'.join(f'\t\t\t\t{k} = Input {{ Value = {v:.4f}, Expression = "Template.{k}", }},' for k, v in BOXV.items())

LINKC = '\t\t\t\tRed1 = Input { Value = 1, Expression = "Template.Red1", },\n\t\t\t\tGreen1 = Input { Value = 1, Expression = "Template.Green1", },\n\t\t\t\tBlue1 = Input { Value = 1, Expression = "Template.Blue1", },'


def template(text, font, style, size, center, color, ctls, extra=''):
    uc = ''.join(ctl(c[0], c[1], c[2], c[3], c[4], *c[5:]) for c in ctls)
    vals = '\n'.join(f'\t\t\t\t{c[0]} = Input {{ Value = {c[3]!r}, }},' for c in ctls)
    return f'''		Template = TextPlus {{
			CtrlWZoom = false,
			Inputs = {{
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				SelectElement = Input {{ Value = 1, }},
				Select = Input {{ Value = 1, }},
				StyledText = Input {{ Value = "{text}", }},
				Font = Input {{ Value = "{font}", }},
				Style = Input {{ Value = "{style}", }},
				Size = Input {{ Value = {size}, }},
				Center = Input {{ Value = {{ 0.5, {center} }}, }},
{vals}
{color}
{SHADOW}
{extra}
				VerticalJustificationNew = Input {{ Value = 3, }},
				HorizontalJustificationNew = Input {{ Value = 3, }}
			}},
			UserControls = ordered() {{ {uc}}},
			ViewInfo = OperatorInfo {{ Pos = {{ 0, 0 }} }},
			Version = 1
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


CLEAR = '''		Clear = Background {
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
SHADE = '''		ShadeMask = RectangleMask {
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
'''


def saver(src):
    return f'''		MediaOut1 = Saver {{
			CtrlWZoom = false,
			Inputs = {{
				Index = Input {{ Value = "0", }},
				Input = Input {{ SourceOp = "{src}", Source = "Output", }}
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 550, 132 }} }},
		}}
'''


def comp(tools):
    return f'''Composition {{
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


LABEL_CTL = [
    ('InAt', 'In At', 'num', 0, 'Frame (from the clip start) the text fades and rises in', 0, 10000, 120, True),
]
label = (template('FRS increase in recent years', 'Poppins', 'Light', 0.055, 0.36, WHITE, LABEL_CTL)
         + xf('XfL', 'Template', '110, 0', f'Center = Input {{ Value = {{ 0.5, 0.5 }}, Expression = "{lua(XFL_CENTER)}", }},')
         + CLEAR
         + merge('MergeL', 'Clear', 'XfL', '440, 0', MERGE_L)
         + saver('MergeL'))

COUNT_CTL = [
    ('NumFrom', 'Number From', 'num', 0, 'Count starts at this value; it lands on the number in the text', -1e9, 1e9, 1000000),
    ('CountAt', 'Count At', 'num', 0, 'Frame (from the clip start) the number pops in and starts counting', 0, 10000, 120, True),
    ('CountFrames', 'Count Frames', 'num', 20, 'Frames the count takes (lands on the spoken number)', 1, 1000, 60, True),
    ('EndScale', 'End Scale', 'num', 1, 'Number size after the count (below 1 shrinks it)', 0.2, 2, 2),
]
NUM_CENTER = ': return Point(Template.Center.X, Template.Center.Y)'
number = f'''		Number = TextPlus {{
			CtrlWZoom = false,
			Inputs = {{
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				StyledText = Input {{ Value = "$800,000", Expression = "{lua(COUNT_TEXT)}", }},
				Font = Input {{ Value = "DM Serif Display", Expression = "Template.Font", }},
				Style = Input {{ Value = "Regular", Expression = "Template.Style", }},
				Size = Input {{ Value = 0.21, Expression = "Template.Size", }},
				Center = Input {{ Value = {{ 0.5, 0.298 }}, Expression = "{lua(NUM_CENTER)}", }},
{LINKC}
{SHADOW}
{BOX_N}
				VerticalJustificationNew = Input {{ Value = 3, }},
				HorizontalJustificationNew = Input {{ Value = 3, }},
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 0, 66 }} }},
		}},
'''
count = (template('$800,000', 'DM Serif Display', 'Regular', 0.21, 0.298, WHITE, COUNT_CTL, BOX_T) + number
         + xf('XfN', 'Number', '110, 66', f'Size = Input {{ Value = 1, Expression = "{lua(XFN_SIZE)}", }},\n\t\t\t\tPivot = Input {{ Value = {{ 0.5, 0.298 }}, Expression = "{lua(NUM_CENTER)}", }},')
         + CLEAR + merge('MergeN', 'Clear', 'XfN', '440, 66', MERGE_N) + saver('MergeN'))

for name, tools in (('Stat Label (ML).comp', label), ('Count Pop (ML).comp', count)):
    c = comp(tools)
    open(os.path.join(args.outdir, name), 'w').write(c)
    print('wrote', name, len(c), 'bytes')
