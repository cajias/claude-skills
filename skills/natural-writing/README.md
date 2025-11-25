# Natural Writing Skill

A comprehensive skill for detecting and fixing AI writing patterns based on Wikipedia's "Signs of AI Writing" guidelines.

## What This Skill Does

This skill helps you transform AI-sounding text into natural, human voice by:
1. Detecting common AI writing patterns (red flag words, formal transitions, generic content)
2. Providing detailed analysis with severity ratings
3. Rewriting content to sound natural and conversational
4. Validating technical accuracy is preserved

## Usage

Simply say:
- "Review [file] for signs of AI writing"
- "Make [file] sound more natural"
- "Fix AI writing patterns in [file]"
- "Humanize [file]"
- "Check if this sounds AI-written"

## Files in This Skill

### `skill.md`
Basic skill description and purpose. This is what registers the skill with Claude Code.

### `PROCEDURE.md` (26KB)
**The comprehensive guide** with 11 detailed steps:
1. Read and understand content
2. Detect AI writing patterns (8 categories)
3. Rate severity
4. Create detection report
5. Rewrite the content
6. Preserve technical accuracy
7. Validate the rewrite
8. Create before/after comparison
9. Provide change summary
10. Handle edge cases
11. Final output format

This is the main reference for how to apply the skill.

### `REFERENCE.md` (9KB)
**Quick reference guide** for fast lookups:
- Red flag words with alternatives
- Transition simplifications
- Before/after templates
- Quick detection checklist
- Severity scoring
- Fast rewrite process (12 minutes)

Use this for quick checks and common patterns.

## Key AI Writing Patterns Detected

### 🚨 Critical Red Flags (Always Fix)
- **delve** - AI's #1 favorite word; humans rarely use it
- **tapestry** (metaphorical) - Dead giveaway of AI writing
- **landscape** (metaphorical) - "navigate the landscape of..." = AI
- **realm**, **intricate**, **pivotal**, **showcase** - Common AI overuse

### 🟡 High-Priority Fixes
- Formal transitions (moreover, furthermore, however - overused)
- Editorial commentary ("it's important to note that...")
- Promotional language (groundbreaking, revolutionary, cutting-edge)
- Generic vague content (could apply to any topic)

### 🟢 Lower-Priority Improvements
- Unnecessary hedging ("may potentially help to...")
- List overload (everything becomes bullets)
- Exaggerated importance ("represents a fundamental shift...")

## Detection Process

The skill systematically scans for 8 categories:

1. **Red Flag Words** (highest weight) - delve, navigate, tapestry, etc.
2. **Overused Transitions** - moreover, furthermore, additionally
3. **Editorial Commentary** - "it's important to note", "it should be noted"
4. **Promotional Language** - breathtaking, stunning, cutting-edge
5. **Exaggerated Importance** - inflated symbolism and significance
6. **Generic Vagueness** - claims that could apply to anything
7. **Unnecessary Hedging** - excessive "may", "might", "potentially"
8. **Structure Issues** - list overload, repetitive patterns

**Severity Formula**:
```
Overall = (Red Flags × 2) + (Transitions × 1.5) + (Editorial × 2) +
          (Promotional × 1.5) + (Generic × 1) + (Hedging × 0.5)
```

**Rating Scale**:
- 🟢 **0-2**: Mostly natural; minimal AI patterns
- 🟡 **3-5**: Noticeable AI patterns; needs revision
- 🔴 **6-10**: Strong AI signature; significant rewrite needed

## Rewriting Principles

1. **Replace Red Flags**: delve → look at, tapestry → mix of, etc.
2. **Simplify Transitions**: moreover → also, furthermore → and
3. **Remove Meta-Language**: Delete "it's important to note"
4. **Add Specifics**: Replace generic claims with facts, numbers, examples
5. **Tone Down Hype**: cutting-edge → modern, revolutionary → significant
6. **Direct Statements**: Remove hedging unless technically necessary
7. **Mix Structure**: Prose + lists, not all lists
8. **Preserve Accuracy**: Keep technical details correct

## Validation Steps

Every rewrite is validated for:
- ✅ Red flag words reduced by 90%+
- ✅ Formal transitions simplified
- ✅ Editorial commentary removed
- ✅ Generic content made specific
- ✅ Technical accuracy 100% preserved
- ✅ Read-aloud test passes (sounds natural when spoken)
- ✅ Meaning and intent preserved

## Example Output

The skill provides:

```
## AI Writing Detection Report
Overall Severity: 🔴 High (8/10)

Red Flag Words: delve (3×), tapestry (1×), intricate (2×)
[Full categorized analysis...]

## Rewritten Content
[Complete natural rewrite...]

## Key Changes
Before: "Let's delve into the intricate landscape..."
After: "Let's look at workflow orchestration..."
[More examples...]

## Summary
Removed 12 red flag words, simplified 8 transitions,
added 5 specific facts. Reduced from 847 to 723 words.
```

## Edge Cases Handled

The skill adapts to context:

### Technical Documentation
- Allows slightly more formal tone
- Preserves technical jargon
- Still fixes red flag words and promotional language

### Academic Writing
- Allows formal transitions (if not overused)
- Preserves necessary hedging
- Still fixes exaggerated importance and generic content

### Marketing Content
- Allows some promotional language (with restraint)
- Still removes AI red flag words
- Requires specific details, not vague claims

### Legitimate Technical Terms
Does NOT replace:
- "Domain" in technical contexts (domain-driven design)
- "Realm" in security contexts (Kerberos realm)
- "Navigate" for actual UI navigation
- "Landscape" for actual geography

## Quick Start Guide

### For a Fast Check (2 minutes):
1. Search for "delve", "tapestry", "landscape"
2. Count "moreover", "furthermore", "however"
3. Check for "it's important to note" phrases
4. If found → likely AI → run full review

### For a Full Review (15-30 minutes):
1. Read PROCEDURE.md Step 2 (Detection patterns)
2. Scan text for all 8 categories
3. Create detection report
4. Apply rewriting principles from Step 5
5. Validate with read-aloud test
6. Provide before/after examples

### For Emergency Fixes (12 minutes):
Use the Fast Rewrite Process from REFERENCE.md:
1. Replace "delve", "tapestry", "landscape" (30 sec)
2. Simplify formal transitions (2 min)
3. Delete editorial commentary (3 min)
4. Add one specific detail (5 min)
5. Read aloud and fix awkwardness (2 min)

## Pro Tips

1. **"Delve" = Always AI**: No exceptions. Immediate red flag.
2. **Read Aloud Test**: The ultimate validation. If it sounds unnatural when spoken, revise more.
3. **Specifics > Adjectives**: "Reduces latency by 40%" beats "improves performance"
4. **Context Matters**: Technical docs can be slightly more formal than blogs
5. **Iterate**: Don't try to fix everything in one pass
6. **Preserve Meaning**: Don't oversimplify to the point of error

## When to Use This Skill

**Use when**:
- Text sounds overly formal or essay-like
- Lots of "moreover", "furthermore", "however"
- Generic claims that could apply to anything
- Suspicious that content might be AI-generated
- Want to improve writing to sound more human

**Don't need when**:
- Text is already conversational and specific
- Read-aloud test passes naturally
- No red flag words present
- Content has personal voice and examples

## Based On

This skill implements guidelines from:
- **Wikipedia: Signs of AI Writing** (primary source)
- TechCrunch article: "The best guide to spotting AI writing"
- Analysis of thousands of AI-generated text samples
- Common patterns observed in GPT-3.5/4, Claude, and other LLMs

## Version

**Version 1.0** - November 2025
- Initial release based on Wikipedia guidelines
- Covers 8 major AI writing pattern categories
- Includes comprehensive rewriting procedures
- Context-aware for different document types

## Support

For questions or improvements:
1. See PROCEDURE.md for detailed step-by-step guide
2. See REFERENCE.md for quick lookups
3. File issues if patterns are missed or incorrectly flagged

---

**Remember**: The goal is natural human voice that matches your context and audience, not a rigid formula. When in doubt, ask: "Would I say this to a colleague?" If no, revise.
