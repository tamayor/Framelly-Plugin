#!/usr/bin/env python3
"""Generates the "Word Box Slide" preset for Framelly.

Look (2026-12-12, WA-261130 12 In Debt key captions): white words appear one by one, and a rounded box in the accent
colour sits behind the word being said, sliding and resizing from word to word (ease out with a small overshoot). The
box pops in on the first word.

Timing follows the Word by Word Typing contract, so the panel's timing bar and Fit to words work unchanged: the
Template is a normal Text+ with a "Typing Frames" slider and a write-on End expression that shows one more word per
step (fusion_bridge keys End as one step per spoken word when fitted). The box never has timing of its own: it reads
Template End at this frame and the frames before it, so it always lands on the word that has just appeared.

Nodes: Template (the text, rendered), BoxBG (Background in the Box Color) masked by BoxMask (RectangleMask whose
Center / Width / Height / Corner Radius are expressions of the Template), Merge1 (box under the text), MediaOut1.
Word positions come from the font's advance widths (Poppins Bold, baked below) x the Text+ em (WSCALE, measured for the
Kinetic presets); the font is part of the look, so place it with keepPresetStyle.

Usage: gen-box-slide.py OUT.comp [--font-style Bold] [--box #DA3558]
"""
import argparse
import os

from fontTools.ttLib import TTFont

ap = argparse.ArgumentParser()
ap.add_argument('out')
ap.add_argument('--font-style', default='Bold')
ap.add_argument('--box', default='#DA3558')
args = ap.parse_args()

WSCALE = 0.318      # Text+ em in Size x frame-height units (gen-justified-pop.py)
ASC, DESC = 1.05, 0.35   # Poppins line box (hhea), em


def lua(s):
    return s.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')


def font_path(style):
    for d in (os.path.expanduser('~/Library/Fonts'), '/Library/Fonts',
              os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts')):
        p = os.path.join(d, 'Poppins-%s.ttf' % style)
        if os.path.exists(p):
            return p
    raise SystemExit('Poppins-%s.ttf not found' % style)


f = TTFont(font_path(args.font_style))
upm = f['head'].unitsPerEm
cmap = f.getBestCmap()
adv = ','.join('[%d]=%.4f' % (cp, f['hmtx'][cmap[cp]][0] / upm) for cp in range(32, 127) if cp in cmap)
ADV = '{' + adv + '}'
hx = args.box.lstrip('#')
BR, BG, BB = (int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))

# Word start frames (from the clip's start), shared by the End expression and the box: "Word Frames" (comma list, set
# per clip from the spoken words) or, when empty, Word by Word Typing's steps over Typing Frames.
TIMING = r"""local function wordStarts(T, n)
  local len = comp.RenderEnd - comp.RenderStart + 1
  local wf = T.WordFrames
  if type(wf) ~= "string" then wf = wf and wf.Value or "" end
  local F = {}
  for v in tostring(wf or ""):gmatch("[-%d%.]+") do F[#F + 1] = tonumber(v) end
  if #F > 0 then
    for k = #F + 1, n do F[k] = F[k - 1] + 4 end
    return F
  end
  local fps = tonumber(comp:GetPrefs("Comp.FrameFormat.Rate")) or 25
  local dur = math.floor(tonumber(T.TypingFrames) or 0)
  if dur <= 0 then dur = math.max(10, len - math.floor(fps + 0.5)) end
  dur = math.max(1, math.min(len - 1, dur))
  for k = 1, n do F[k] = (n <= 1) and 0 or math.ceil((k - 1) * dur / (n - 1) - 1e-9) end
  return F
end
local function shownAt(F, n, rel)
  local k = 0
  for w = 1, n do if F[w] and F[w] <= rel + 1e-6 then k = w end end
  return k
end
"""

# End: one more word per step (Word by Word Typing's write-on), steps at the word start frames
END_EXPR = ': ' + TIMING + r"""local s = Template.StyledText.Value or ""
s = s:gsub("[\128-\191]", "")
local chars, n, inword, ends = #s, 0, false, {}
for i = 1, chars do
  if s:sub(i, i):match("%s") then inword = false
  else
    if not inword then n = n + 1 end
    inword = true
    ends[n] = i
  end
end
if chars == 0 then return 1 end
local k = shownAt(wordStarts(Template, n), n, time - comp.RenderStart)
if k <= 0 then return 0 end
if k >= n then return 1 end
return ends[k] / chars"""

# Box geometry: G = { x, y, w, h } of the box at this frame (frame-width fractions for x / w, frame-height for y / h;
# w = 0 when no word is showing). Shared by the four mask inputs.
CORE = TIMING + r'''local ERR = false
local function run()
local ADV = ''' + ADV + r'''
local WS, ASC, DESC = ''' + repr(WSCALE) + ', ' + repr(ASC) + ', ' + repr(DESC) + r'''
local T = Template
local raw = tostring(T.StyledText.Value or "")
-- characters as the End expression counts them (continuation bytes dropped), with each word's first / last index
local cs, words, line, i = {}, {}, 1, 0
for ch in raw:gmatch("[%z\1-\127\194-\244][\128-\191]*") do
  i = i + 1
  cs[i] = ch
end
local NL = 1
local cur = nil
for k = 1, i do
  local ch = cs[k]
  if ch == "\n" then NL = NL + 1; cur = nil
  elseif ch:match("^%s$") then cur = nil
  else
    if not cur then cur = { s = k, e = k, line = NL }; words[#words + 1] = cur end
    cur.e = k
  end
end
local nW = #words
local sz = tonumber(T.Size) or 0.08
local em = WS * sz
local asp = (tonumber(T.Width) or 1080) / (tonumber(T.Height) or 1920)
local LS = tonumber(T.LineSpacing) or 1
local function aw(ch) if #ch == 1 then return ADV[ch:byte()] or 0.6 end return 0.6 end
-- per line: start index, width (em); per word: x0, x1 (em from the line start)
local lw, lineOf, x = {}, {}, 0
local ln = 1
lw[1] = 0
for k = 1, i do
  local ch = cs[k]
  if ch == "\n" then ln = ln + 1; lw[ln] = 0
  else lw[ln] = lw[ln] + aw(ch) end
end
local pos, px, pl = {}, 0, 1
for k = 1, i do
  local ch = cs[k]
  if ch == "\n" then pl = pl + 1; px = 0
  else pos[k] = px; px = px + aw(ch) end
end
local function geom(w)
  local W = words[w]
  if not W then return nil end
  local x0 = pos[W.s] - lw[W.line] / 2
  local x1 = pos[W.e] + aw(cs[W.e]) - lw[W.line] / 2
  local pitch = (ASC + DESC) * LS
  local H = (NL - 1) * pitch + ASC + DESC
  local base = H / 2 - ASC - (W.line - 1) * pitch
  local cy = base + (ASC - DESC) / 2
  local padx = tonumber(T.BoxPadX) or 0.2
  local bh = (ASC + DESC) * (tonumber(T.BoxHeight) or 0.85)
  return { x = (x0 + x1) / 2 * em, y = cy * em + (tonumber(T.BoxOffsetY) or 0) * em, w = (x1 - x0 + 2 * padx) * em, h = bh * em }
end
local S = math.max(1, math.floor(tonumber(T.SlideFrames) or 4))
local F = wordStarts(T, nW)
local rel = time - comp.RenderStart
local k0 = shownAt(F, nW, rel)
local G = { x = 0, y = 0, w = 0, h = 0 }
if k0 > 0 then
  local to = geom(k0)
  local p = math.min(1, math.max(0, (rel - F[k0] + 1) / S))
  local B = 1.70158 * (tonumber(T.Bounce) or 0.6)
  local q = p - 1
  local e = 1 + (B + 1) * q * q * q + B * q * q
  if k0 > 1 and p < 1 then
    local a = geom(k0 - 1)
    G = { x = a.x + (to.x - a.x) * e, y = a.y + (to.y - a.y) * e, w = a.w + (to.w - a.w) * e, h = a.h + (to.h - a.h) * e }
  elseif k0 == 1 and p < 1 then
    local sc = 0.55 + 0.45 * e
    G = { x = to.x, y = to.y, w = to.w * sc, h = to.h * sc }
  else
    G = to
  end
end
return G, asp, T
end
local ok, G, asp, T = pcall(run)
if not ok then ERR = true; G = { x = 0, y = 0, w = 0.05, h = 0.05 }; asp = 0.5625; T = Template end
'''


def mask_expr(tail):
    return ': ' + CORE + tail


CENTER = mask_expr('return Point(T.Center.X + G.x / asp, T.Center.Y + G.y)')
WIDTH = mask_expr('return math.max(0, G.w / asp)')
HEIGHT = mask_expr('return math.max(0, G.h)')   # RectangleMask Height is in frame heights, Width in frame widths
RADIUS = ': return tonumber(Template.BoxRound) or 0.45'


def slider(id_, name, default, lo, hi, scale_hi, status, integer=False):
    return (f'{id_} = {{ LINKS_Name = "{name}", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", '
            f'{"INP_Integer = true, " if integer else ""}INP_Default = {default}, INP_MinAllowed = {lo}, INP_MaxAllowed = {hi}, '
            f'INP_MinScale = {lo}, INP_MaxScale = {scale_hi}, ICS_ControlPage = "Text", INP_External = false, '
            f'INPS_StatusText = "{status}", }}, ')


SLIDERS = [
    ('SlideFrames', 'Slide Frames', 4, 1, 30, 12, 'Frames the box takes to slide onto the next word', True),
    ('Bounce', 'Bounce', 0.6, 0, 3, 2, 'Overshoot of the slide (0 = none)', False),
    ('BoxPadX', 'Box Padding', 0.2, 0, 1, 0.6, 'Space left and right of the word inside the box (em)', False),
    ('BoxHeight', 'Box Height', 0.85, 0.3, 1.5, 1.2, 'Box height as a share of the line height', False),
    ('BoxOffsetY', 'Box Y Offset', 0, -0.5, 0.5, 0.5, 'Moves the box up (+) or down (-) behind the word (em)', False),
    ('BoxRound', 'Box Roundness', 0.45, 0, 1, 1, 'Corner radius (1 = pill)', False),
]
uc = ''.join([
    'TypingFrames = { LINKS_Name = "Typing Frames", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", '
    'INP_Integer = true, INP_Default = 0, INP_MinAllowed = 0, INP_MaxAllowed = 1000, INP_MinScale = 0, INP_MaxScale = 120, '
    'ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "Frames the words take to come in (0 = clip length minus 1 second, at least 10 frames)", }, ',
    'WordFrames = { LINKS_Name = "Word Frames", LINKID_DataType = "Text", INPID_InputControl = "TextEditControl", TEC_Lines = 1, '
    'ICS_ControlPage = "Text", INP_External = false, INPS_StatusText = "Frame (from the clip start) each word comes in, comma separated; empty = even steps over Typing Frames", }, ',
    'BoxRed = { LINKS_Name = "Box Color", LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 7, IC_ControlID = 0, '
    f'INP_Default = {BR:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
    f'BoxGreen = {{ LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 7, IC_ControlID = 1, INP_Default = {BG:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
    f'BoxBlue = {{ LINKID_DataType = "Number", INPID_InputControl = "ColorControl", IC_ControlGroup = 7, IC_ControlID = 2, INP_Default = {BB:.4f}, INP_MinScale = 0, INP_MaxScale = 1, ICS_ControlPage = "Text", INP_External = false, }}, ',
] + [slider(*s_) for s_ in SLIDERS])
slider_inputs = '\n'.join(f'\t\t\t\t{id_} = Input {{ Value = {d}, }},' for id_, _, d, *_ in SLIDERS)

comp = f'''Composition {{
	CurrentTime = 30,
	RenderRange = {{ 0, 59 }},
	GlobalRange = {{ 0, 59 }},
	CurrentID = 20,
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
		Template = TextPlus {{
			CtrlWZoom = false,
			Inputs = {{
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				SelectElement = Input {{ Value = 1, }},
				Select = Input {{ Value = 1, }},
				StyledText = Input {{ Value = "slide the box word by word", }},
				TypingFrames = Input {{ Value = 0, }},
				BoxRed = Input {{ Value = {BR:.4f}, }},
				BoxGreen = Input {{ Value = {BG:.4f}, }},
				BoxBlue = Input {{ Value = {BB:.4f}, }},
{slider_inputs}
				End = Input {{
					Value = 1,
					Expression = "{lua(END_EXPR)}",
				}},
				Font = Input {{ Value = "Poppins", }},
				Style = Input {{ Value = "{args.font_style}", }},
				Size = Input {{ Value = 0.095, }},
				Enabled3 = Input {{ Value = 1, }},
				Softness3 = Input {{ Value = 1, }},
				SoftnessX3 = Input {{ Value = 8, }},
				SoftnessY3 = Input {{ Value = 8, }},
				Red3 = Input {{ Value = 0, }},
				Green3 = Input {{ Value = 0, }},
				Blue3 = Input {{ Value = 0, }},
				Opacity3 = Input {{ Value = 0.6, }},
				Offset3 = Input {{ Value = {{ 0.003, -0.005 }}, }},
				Red1 = Input {{ Value = 1, }},
				Green1 = Input {{ Value = 1, }},
				Blue1 = Input {{ Value = 1, }},
				VerticalJustificationNew = Input {{ Value = 3, }},
				HorizontalJustificationNew = Input {{ Value = 3, }}
			}},
			UserControls = ordered() {{ {uc}}},
			ViewInfo = OperatorInfo {{ Pos = {{ 0, 0 }} }},
			Version = 1
		}},
		BoxMask = RectangleMask {{
			CtrlWZoom = false,
			Inputs = {{
				Filter = Input {{ Value = FuID {{ "Fast Gaussian" }}, }},
				SoftEdge = Input {{ Value = 0, }},
				MaskWidth = Input {{ Value = 1080, }},
				MaskHeight = Input {{ Value = 1920, }},
				PixelAspect = Input {{ Value = {{ 1, 1 }}, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				ClippingMode = Input {{ Value = FuID {{ "None" }}, }},
				Center = Input {{ Value = {{ 0.5, 0.5 }}, Expression = "{lua(CENTER)}", }},
				Width = Input {{ Value = 0.3, Expression = "{lua(WIDTH)}", }},
				Height = Input {{ Value = 0.06, Expression = "{lua(HEIGHT)}", }},
				CornerRadius = Input {{ Value = 0.45, Expression = "{lua(RADIUS)}", }},
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 0, -66 }} }},
		}},
		BoxBG = Background {{
			CtrlWZoom = false,
			Inputs = {{
				EffectMask = Input {{ SourceOp = "BoxMask", Source = "Mask", }},
				GlobalOut = Input {{ Value = 59, }},
				Width = Input {{ Value = 1080, }},
				Height = Input {{ Value = 1920, }},
				UseFrameFormatSettings = Input {{ Value = 1, }},
				TopLeftRed = Input {{ Value = {BR:.4f}, Expression = "Template.BoxRed", }},
				TopLeftGreen = Input {{ Value = {BG:.4f}, Expression = "Template.BoxGreen", }},
				TopLeftBlue = Input {{ Value = {BB:.4f}, Expression = "Template.BoxBlue", }},
				TopLeftAlpha = Input {{ Value = 1, }},
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 110, -66 }} }},
		}},
		Merge1 = Merge {{
			CtrlWZoom = false,
			Inputs = {{
				Background = Input {{ SourceOp = "BoxBG", Source = "Output", }},
				Foreground = Input {{ SourceOp = "Template", Source = "Output", }},
				PerformDepthMerge = Input {{ Value = 0, }},
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 220, 0 }} }},
		}},
		MediaOut1 = Saver {{
			CtrlWZoom = false,
			Inputs = {{
				Index = Input {{ Value = "0", }},
				Input = Input {{ SourceOp = "Merge1", Source = "Output", }}
			}},
			ViewInfo = OperatorInfo {{ Pos = {{ 330, 0 }} }},
		}}
	}},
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
