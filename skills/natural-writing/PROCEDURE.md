# Natural Writing Review & Rewrite Procedure

This procedure detects and fixes AI writing patterns based on Wikipedia's "Signs of AI Writing" guidelines.

## Step 1: Read and Understand the Content

1. **Read the full text** thoroughly
2. **Identify the context**: Technical documentation? Blog post? Academic writing? Business communication?
3. **Note the intended audience**: Developers? General public? Executives? Academics?
4. **Understand the purpose**: Inform? Persuade? Explain? Document?

**Why this matters**: The appropriate voice and formality depend on context. Technical docs can be more formal than blog posts.

---

## Step 2: Detect AI Writing Patterns

Systematically scan for these indicators:

### A. Red Flag Words and Phrases (HIGHEST PRIORITY)

These words/phrases are the strongest indicators of AI writing:

| Category | Words/Phrases | Why They're AI Tells |
|----------|---------------|---------------------|
| **Exploration Verbs** | delve, delve into, delving | AI's favorite word; humans rarely use it |
| **Navigation Language** | navigate, navigating the landscape | Overused metaphor in AI writing |
| **Visual Metaphors** | landscape (non-literal), tapestry, mosaic, fabric | AI loves fancy imagery for abstract concepts |
| **Domain/Space Language** | realm, domain (abstract), sphere, arena | Unnecessarily grandiose |
| **Quality Adjectives** | meticulous, pivotal, robust, vibrant, dynamic | Overused intensifiers |
| **Demonstration Verbs** | showcasing, underscoring, highlighting | Promotional tone |
| **Complexity Words** | intricate, nuanced, multifaceted, holistic | AI thinks everything is complex |
| **Importance Markers** | crucial, essential, paramount, imperative | Everything is critically important |

**Example Detection**:
```
❌ AI: "Let's delve into the intricate landscape of workflow orchestration"
✅ Human: "Let's look at workflow orchestration"

❌ AI: "This showcases the pivotal role of caching in the realm of AI agents"
✅ Human: "This shows how important caching is for AI agents"
```

### B. Overused Transitions and Connectors

AI loves these formal transitions:

| Transition Type | AI Overuses | Human Alternatives |
|----------------|-------------|-------------------|
| **Addition** | moreover, furthermore, additionally | also, and, plus, too |
| **Contrast** | however, nevertheless, on the other hand | but, yet, though, still |
| **Emphasis** | indeed, notably, significantly | in fact, actually, [no word needed] |
| **Sequence** | subsequently, consequently, thus | then, so, as a result |

**Detection Pattern**: If you see 3+ formal transitions in a paragraph, it's likely AI.

**Example**:
```
❌ AI: "Temporal provides durability. Moreover, it offers human-in-the-loop support.
        Furthermore, it enables multi-agent coordination."

✅ Human: "Temporal provides durability, human-in-the-loop support, and
          multi-agent coordination."
```

### C. Editorial Commentary and Meta-Language

These phrases signal AI editorializing:

- "It's important to note that..."
- "It is worth mentioning that..."
- "It should be noted that..."
- "No discussion would be complete without..."
- "One must consider..."
- "It's crucial to understand that..."
- "It cannot be overstated that..."
- "Interestingly enough..."

**Why problematic**: These are filler that adds no information. Just state the fact.

**Example**:
```
❌ AI: "It's important to note that Temporal supports long-running workflows."
✅ Human: "Temporal supports long-running workflows."

❌ AI: "No discussion of orchestration would be complete without mentioning durability."
✅ Human: "Durability is essential for orchestration."
```

### D. Promotional and Hyperbolic Language

AI tends toward marketing language:

| Category | AI Phrases | Problem |
|----------|-----------|---------|
| **Breathless Adjectives** | stunning, breathtaking, remarkable, extraordinary | Overselling |
| **Heritage/Culture** | rich cultural heritage, vibrant community, thriving ecosystem | Generic praise |
| **Natural Beauty** | pristine, picturesque, majestic, serene | Overused clichés |
| **Excellence Claims** | cutting-edge, state-of-the-art, world-class, best-in-class | Marketing speak |
| **Transformation** | game-changing, revolutionary, groundbreaking, transformative | Hyperbole |

**Example**:
```
❌ AI: "Temporal offers a cutting-edge, revolutionary approach to the dynamic landscape
        of workflow orchestration, with stunning capabilities."

✅ Human: "Temporal provides a modern approach to workflow orchestration with strong
          durability features."
```

### E. Exaggerated Importance and Symbolism

AI inflates significance and adds symbolic meaning:

**Pattern**: "[Thing] represents/symbolizes/embodies [broader concept]"

**Examples**:
```
❌ AI: "The human-in-the-loop pattern represents a fundamental shift in how we think
        about AI agency and autonomy."
✅ Human: "The human-in-the-loop pattern lets humans approve AI actions."

❌ AI: "Caching embodies the principle of efficiency in modern systems."
✅ Human: "Caching makes systems faster."
```

### F. Generic and Vague Content

**Statistical Regression to the Mean**: AI smooths specific facts into generic statements.

**Detection Questions**:
- Could this sentence apply to 10+ different topics with minor word swaps?
- Does it contain specific facts, numbers, or unique details?
- Is it saying something meaningful or just filling space?

**Examples**:
```
❌ AI (generic): "The platform offers a comprehensive suite of features designed to
                  meet the diverse needs of modern enterprises."
✅ Human (specific): "The platform includes workflow durability, signal-based approvals,
                      and multi-agent coordination."

❌ AI (vague): "This approach provides numerous benefits across various use cases."
✅ Human (specific): "This approach reduces costs by 40% and cuts deployment time from
                      hours to minutes."
```

### G. Unnecessary Hedging and Qualifiers

AI hedges more than humans:

- "can help to", "may be able to", "might potentially"
- "generally", "typically", "often", "usually" (when not needed)
- "relatively", "somewhat", "fairly", "quite"
- "various", "numerous", "multiple", "several" (when you can be specific)

**Example**:
```
❌ AI: "Temporal can help to potentially improve the reliability of your workflows."
✅ Human: "Temporal improves workflow reliability."

❌ AI: "There are various factors that might influence performance."
✅ Human: "Network latency and worker count influence performance."
```

### H. List and Bullet Overload

AI loves making everything a list:

**Problem Pattern**:
- Multiple paragraphs in a row that are all bulleted lists
- Lists with single-item sub-bullets
- Lists where prose would be clearer
- Numbered lists for things that aren't sequential

**Example**:
```
❌ AI structure:
Benefits:
- Benefit 1
- Benefit 2
  - Sub-benefit 2a

Features:
- Feature 1
- Feature 2

Advantages:
- Advantage 1

✅ Human structure:
The main benefits are X, Y, and Z. Feature A provides X, while feature B enables Y.
This approach has one key advantage: Z.
```

---

## Step 3: Rate AI-ness Severity

For each category, assign a severity:

| Rating | Meaning | Example |
|--------|---------|---------|
| 🟢 **Low** (0-2) | Minimal AI patterns; mostly natural | 0-1 red flag words per 500 words |
| 🟡 **Medium** (3-5) | Noticeable AI patterns; needs revision | 2-4 red flag words; some formal transitions |
| 🔴 **High** (6-10) | Strong AI signature; significant rewrite needed | 5+ red flag words; multiple pattern types |

**Overall Severity Formula**:
```
Overall = (Red Flags × 2) + (Transitions × 1.5) + (Editorial × 2) +
          (Promotional × 1.5) + (Generic × 1) + (Hedging × 0.5)
```

---

## Step 4: Create Detection Report

Format the findings clearly:

```markdown
## AI Writing Detection Report

**Overall Severity**: 🔴 High (8/10)

### Red Flag Words Found (Critical)
- "delve" (line 12, 45, 67) - 3 instances
- "landscape" (line 23) - 1 instance (metaphorical use)
- "tapestry" (line 89) - 1 instance
- "intricate" (line 34, 78) - 2 instances
- "pivotal" (line 56) - 1 instance

**Impact**: 8 red flag words in 800 words = very high AI likelihood

### Overused Transitions (High)
- "Moreover" - 4 instances
- "Furthermore" - 3 instances
- "However" - 6 instances (excessive)

**Impact**: Essay-like formal tone

### Editorial Commentary (Medium)
- "It's important to note" - 2 instances (lines 23, 67)
- "It should be noted" - 1 instance (line 45)

**Impact**: Unnecessary meta-language

### Promotional Language (Low)
- "cutting-edge" - 1 instance (line 12)

### Generic Content (Medium)
- Lines 34-38: Could apply to any technology platform
- Line 67: Vague benefit claims without specifics

### Specific Examples

**Example 1: Red Flags + Generic Content**
```
Original (lines 12-15):
"Let's delve into the intricate landscape of workflow orchestration.
This cutting-edge technology offers a tapestry of features that
showcases the pivotal role of automation."
```

**Issues**:
- 5 red flag words in 2 sentences
- Extremely generic (says nothing specific)
- Marketing language

---

**Example 2: Editorial Commentary + Hedging**
```
Original (line 45):
"It's important to note that Temporal can help to potentially
improve workflow reliability in various scenarios."
```

**Issues**:
- Unnecessary meta-language ("It's important to note")
- Excessive hedging ("can help to potentially")
- Vague ("various scenarios")

---

### Recommendations

1. **Priority 1**: Replace all red flag words with natural alternatives
2. **Priority 2**: Remove editorial commentary; state facts directly
3. **Priority 3**: Simplify transitions; use casual connectors
4. **Priority 4**: Add specific details to replace generic claims
5. **Priority 5**: Remove unnecessary hedging

**Estimated rewrite effort**: Significant (40-60% of text needs revision)
```

---

## Step 5: Rewrite the Content

Apply these rewriting principles:

### A. Replace Red Flag Words

| Instead of... | Use... |
|--------------|--------|
| delve into | look at, explore, examine, study |
| navigate the landscape | work with, use, understand |
| tapestry of | mix of, combination of, set of |
| realm of | area of, field of, [just remove it] |
| intricate | complex, detailed, [often unnecessary] |
| pivotal | important, key, critical |
| showcases | shows, demonstrates, reveals |
| meticulous | careful, detailed, thorough |
| robust | strong, reliable, solid |
| leverages | uses, takes advantage of, applies |

**Rewriting Strategy**:
1. Try simpler synonym first
2. If no good synonym, restructure sentence
3. Sometimes the word adds no value—just delete it

**Examples**:
```
Before: "Let's delve into the intricate mechanisms of caching"
After: "Let's look at how caching works"

Before: "This showcases the robust nature of the system"
After: "This shows the system is reliable"

Before: "We navigate the landscape of AI orchestration"
After: "We work with AI orchestration" OR just "AI orchestration"
```

### B. Simplify Transitions

**Rule**: Use the simplest connector that works. Often, no connector is needed.

```
Before: "Temporal provides durability. Moreover, it supports signals.
         Furthermore, it enables multi-agent coordination."

After: "Temporal provides durability, supports signals, and enables
        multi-agent coordination."

Before: "The system caches results. However, cache invalidation is complex."
After: "The system caches results, but cache invalidation is complex."

Before: "First, we analyze. Subsequently, we generate code. Finally, we deploy."
After: "First, we analyze. Then we generate code. Then we deploy."
```

### C. Remove Editorial Commentary

**Rule**: Just state the fact. Don't announce that you're stating it.

```
Before: "It's important to note that Dagger uses containers."
After: "Dagger uses containers."

Before: "No discussion would be complete without mentioning durability."
After: "Durability is essential." OR just start discussing durability

Before: "One must consider that long-running workflows need persistence."
After: "Long-running workflows need persistence."
```

### D. Replace Generic with Specific

**Rule**: Add facts, numbers, examples, or concrete details.

```
Before (generic): "The platform offers numerous benefits for enterprises."
After (specific): "The platform reduces deployment time from hours to minutes
                   and cuts infrastructure costs by 40%."

Before (generic): "This approach provides flexibility across various use cases."
After (specific): "This approach works for CI/CD pipelines, data processing,
                   and AI agent orchestration."

Before (generic): "The system is highly scalable and performant."
After (specific): "The system handles 10,000 workflows per second and scales
                   to 100+ worker nodes."
```

### E. Tone Down Promotional Language

**Rule**: Be factual, not salesy. Let features speak for themselves.

```
Before (promotional): "This groundbreaking, revolutionary platform offers
                       cutting-edge capabilities."
After (factual): "This platform provides durable execution and automatic
                  recovery."

Before (breathless): "The stunning integration with OpenAI showcases remarkable
                      capabilities."
After (calm): "The OpenAI integration supports durable agent execution."
```

### F. Remove Exaggerated Importance

**Rule**: Describe what something does, not what it "represents" or "symbolizes."

```
Before: "This pattern represents a fundamental shift in how we conceptualize
         human-AI collaboration."
After: "This pattern lets humans approve AI actions before execution."

Before: "Caching embodies the principle of computational efficiency."
After: "Caching stores results to avoid repeated expensive operations."
```

### G. Reduce Hedging

**Rule**: Be direct. If you're uncertain, say so clearly; otherwise, state facts confidently.

```
Before: "This can help to potentially improve performance in various scenarios."
After: "This improves performance by caching expensive operations."

Before: "Generally, workflows might often benefit from durability."
After: "Workflows that run for hours need durability to survive crashes."
```

### H. Fix Structure Issues

**Rule**: Mix prose and lists. Use lists for items that are truly parallel; use prose for flow.

```
Before (all lists):
Benefits:
- Benefit 1
- Benefit 2

Features:
- Feature 1
- Feature 2

After (mixed):
Temporal provides two key benefits: durability and human-in-the-loop support.
The durability feature automatically saves workflow state, while signals enable
human approval gates.
```

---

## Step 6: Preserve Technical Accuracy

**Critical**: When rewriting, maintain:

1. **Technical Correctness**: Don't oversimplify to the point of error
2. **Necessary Caveats**: Keep legitimate "may" or "can" when accuracy requires it
3. **Important Details**: Don't remove crucial information just because it's complex
4. **Domain Terminology**: Keep standard technical terms (don't replace "Kubernetes" with "container tool")

**Examples of Correct Preservation**:

```
✅ Good simplification:
Before: "Temporal leverages event sourcing to achieve robust durability"
After: "Temporal uses event sourcing for durability"
(Kept technical term "event sourcing", simplified "leverages" and "robust")

❌ Bad simplification:
Before: "Temporal uses event sourcing for durability"
After: "Temporal saves stuff to avoid losing work"
(Removed important technical detail)

✅ Good caveat preservation:
Before: "This approach may not work well for workflows under 1 minute"
After: "This approach may not work well for workflows under 1 minute"
(Kept "may not" because it's a legitimate qualification, not hedging)

❌ Overcorrection:
Before: "This approach may not work well for workflows under 1 minute"
After: "This approach doesn't work for short workflows"
(Removed legitimate uncertainty, made too absolute)
```

---

## Step 7: Validate the Rewrite

Check your rewritten version:

### Validation Checklist

- [ ] **Red flag words**: Reduced by 90%+ (ideally all removed)
- [ ] **Formal transitions**: Replaced with simpler alternatives
- [ ] **Editorial commentary**: All removed
- [ ] **Promotional language**: Toned down to factual
- [ ] **Generic content**: Replaced with specifics where possible
- [ ] **Technical accuracy**: All facts still correct
- [ ] **Readability**: Flows naturally when read aloud
- [ ] **Meaning preserved**: Still conveys the original intent
- [ ] **Information density**: Didn't lose important details
- [ ] **Appropriate tone**: Matches context (blog vs docs vs academic)

### Read-Aloud Test

**Critical Validation**: Read the rewritten text aloud.

- Does it sound like something a human would say in conversation?
- Would you actually speak this way to a colleague?
- Are there still awkward or overly formal phrases?

If it sounds unnatural when spoken, revise further.

---

## Step 8: Create Before/After Comparison

Show key changes with side-by-side examples:

```markdown
## Rewrite Examples

### Example 1: Opening Paragraph

**Before (AI Score: 🔴 9/10)**
```
Let's delve into the intricate landscape of workflow orchestration, where we'll
navigate the tapestry of technologies that showcase the pivotal role of durable
execution. Moreover, it's important to note that this groundbreaking approach
represents a fundamental shift in how enterprises leverage automation across
various domains.
```

**After (AI Score: 🟢 1/10)**
```
Workflow orchestration ensures long-running processes survive failures. Temporal
is the leading platform, providing automatic state persistence and recovery. It's
used by OpenAI, Snap, and Netflix for mission-critical workflows.
```

**Changes Made**:
- Removed 6 red flag words (delve, intricate, landscape, navigate, tapestry, pivotal)
- Eliminated promotional language (groundbreaking, fundamental shift, leverage)
- Removed editorial commentary ("it's important to note")
- Added specific facts (company names, concrete capabilities)
- Simplified transition ("Moreover" → combined sentences)
- Reduced from 49 words to 32 words while adding more information

---

### Example 2: Technical Comparison

**Before (AI Score: 🟡 6/10)**
```
It is worth mentioning that Dagger offers a robust solution for containerized
workflows. Furthermore, its meticulous approach to caching showcases the
intricate balance between performance and reproducibility in the realm of
CI/CD automation.
```

**After (AI Score: 🟢 2/10)**
```
Dagger excels at containerized workflows with intelligent caching. Every
operation runs in an isolated container with exact dependencies, and results
are automatically cached to speed up repeated runs. This makes it ideal for
CI/CD pipelines.
```

**Changes Made**:
- Removed red flag words (robust, meticulous, intricate, realm)
- Eliminated meta-language ("It is worth mentioning")
- Removed vague business speak (showcases, balance)
- Added concrete details (isolated container, exact dependencies, automatic caching)
- Clarified the "why" (ideal for CI/CD)

---

## Step 9: Provide Change Summary

Summarize what was improved:

```markdown
## Rewrite Summary

**Original Length**: 847 words
**Rewritten Length**: 723 words (15% reduction)

**AI Patterns Removed**:
- 12 red flag words → 1 remaining (intentional "robust" in technical context)
- 8 formal transitions → 2 (only where needed for clarity)
- 5 instances of editorial commentary → 0
- 3 promotional phrases → 0
- 6 generic vague claims → replaced with specifics

**Improvements**:
- Added 12 specific facts, numbers, or examples
- Reduced average sentence length from 28 to 19 words
- Improved information density (more facts in fewer words)
- Simplified without losing technical accuracy

**Tone Shift**:
- Before: Formal, essay-like, promotional
- After: Conversational, direct, factual

**Validation**:
- Read-aloud test: Passes (sounds natural)
- Technical accuracy: 100% preserved
- Meaning preservation: Complete
- AI detection: Would likely score as human-written

**Recommended Next Steps**:
1. Review the technical details I added (company names, numbers) for accuracy
2. Verify I haven't oversimplified any critical caveats
3. Check if the tone matches your target audience's expectations
```

---

## Step 10: Handle Edge Cases

### Edge Case 1: Technical Documentation

**Context**: Formal documentation, API references, specifications

**Allowances**:
- Slightly more formal tone is acceptable
- Technical jargon should be preserved
- Passive voice sometimes appropriate ("The function is called")
- Some formality words OK if standard in docs ("subsequently", "aforementioned")

**Still Fix**:
- Red flag words (delve, landscape, tapestry, etc.)
- Editorial commentary
- Promotional language
- Generic vagueness

**Example**:
```
✅ Acceptable formality:
"The workflow is initialized with the specified parameters. Subsequently,
 activities are executed in the defined order."

❌ Still fix this:
"Let's delve into how the workflow leverages the intricate tapestry of
 configurations to showcase robust execution patterns."
```

### Edge Case 2: Academic or Research Writing

**Context**: Papers, research notes, literature reviews

**Allowances**:
- More formal transitions appropriate ("however", "moreover" - if not overused)
- Passive voice standard ("was observed", "has been demonstrated")
- Longer sentences acceptable
- Hedging sometimes required for academic integrity ("may suggest", "appears to indicate")

**Still Fix**:
- Overuse of red flag words
- Exaggerated importance/symbolism
- Marketing language

**Example**:
```
✅ Acceptable academic:
"The results suggest that Temporal provides improved durability. However,
 further research is needed to validate these findings."

❌ Still fix this:
"Let's delve into the vibrant landscape of orchestration technologies, where
 Temporal showcases a groundbreaking tapestry of capabilities."
```

### Edge Case 3: Marketing/Promotional Content

**Context**: Landing pages, product announcements, sales materials

**Allowances**:
- Promotional language is expected (but still use restraint)
- Emphasis on benefits OK
- Some aspirational language acceptable

**Still Fix**:
- Red flag AI words (they sound fake even in marketing)
- Excessive vagueness (even marketing needs specifics)
- Overuse of superlatives

**Example**:
```
✅ Acceptable marketing:
"Transform your workflows with industry-leading durability. Trusted by
 OpenAI and Netflix."

❌ Still fix (too AI):
"Delve into the revolutionary landscape of cutting-edge orchestration.
 Our groundbreaking platform showcases an intricate tapestry of
 state-of-the-art capabilities."
```

### Edge Case 4: Legitimate Technical Terms

**Do NOT replace** these even if they appear on red flag lists:

- **"Landscape"** when referring to actual physical landscapes
- **"Domain"** in technical contexts (domain-driven design, DNS domain)
- **"Realm"** in security contexts (Kerberos realm, security realm)
- **"Robust"** when describing fault tolerance (though "reliable" is often better)
- **"Navigate"** when literally navigating UIs or filesystems

**Example**:
```
✅ Legitimate uses:
"The security realm defines authentication boundaries."
"Navigate to Settings > Advanced."
"This algorithm is robust to network failures."

❌ Metaphorical AI uses:
"Navigate the landscape of modern technologies."
"In the realm of AI orchestration..."
```

---

## Step 11: Final Output Format

Provide the complete deliverable:

```markdown
# Natural Writing Review: [Filename]

## AI Writing Detection Report
[Full detection report from Step 4]

## Rewritten Content
[Complete rewritten text]

## Key Changes
[Before/after examples from Step 8]

## Summary
[Change summary from Step 9]

## Recommendations for Future Writing
Based on this review, here are patterns to avoid:

1. **Your Most Frequent AI Pattern**: [e.g., "You use 'delve' frequently - replace
   with simpler verbs"]
2. **Secondary Issue**: [e.g., "Excessive formal transitions - use simpler connectors"]
3. **Positive Patterns**: [e.g., "Your technical explanations are clear and specific"]

**Quick Reference for Future**:
- ❌ Avoid: [Top 5 words/phrases found in your writing]
- ✅ Use instead: [Alternatives]
```

---

## Additional Guidelines

### When to Preserve "AI-like" Patterns

Sometimes patterns that look AI-like are actually appropriate:

1. **Established Technical Conventions**: If an industry uses certain formal language
2. **Legal/Compliance Requirements**: Some contexts require specific wording
3. **International Audiences**: Slightly more formal can aid non-native speakers
4. **Consistency with Existing Documentation**: Match the style of the surrounding material

**Always ask**: Is this pattern here because AI likes it, or because it serves a legitimate purpose?

### Iterative Refinement

For heavily AI-written text:

1. **First pass**: Remove obvious red flags and editorial commentary
2. **Second pass**: Simplify transitions and add specifics
3. **Third pass**: Read aloud and fix remaining awkward phrases
4. **Final pass**: Validate technical accuracy

Don't try to fix everything in one pass—it's overwhelming and you'll miss issues.

### Maintaining Voice

When rewriting:

- **Preserve personality**: If the original has humor or attitude, keep it
- **Respect style**: Conversational blog ≠ formal documentation
- **Cultural context**: Some regions/industries prefer more formal language

The goal is natural human writing, not a specific "voice."

---

## Success Criteria

A successful rewrite achieves:

1. **AI Detection**: Would score as likely human-written
2. **Readability**: Flows naturally when read aloud
3. **Information Density**: More specific information in same or fewer words
4. **Technical Accuracy**: All facts and details preserved
5. **Appropriate Tone**: Matches context and audience
6. **Engagement**: More interesting and easier to read than original

**If unsure**: Apply the "would I say this to a colleague?" test. If not, revise further.
