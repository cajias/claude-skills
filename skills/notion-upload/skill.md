# Notion Upload Skill

Upload markdown files to Notion with proper formatting, concurrent processing, and comprehensive error handling using the official Notion MCP server.

## Key Features

- **Mermaid Diagrams**: Automatically embeds .mmd files as native Mermaid code blocks (not separate pages)
- **Combined or Subpages**: Regular markdown can be uploaded as separate pages or merged into one
- **Concurrent Processing**: Handles multiple files efficiently with error isolation
- **Rich Formatting**: Preserves all markdown formatting (headers, lists, code, tables, etc.)

## Prerequisites

This skill requires the official Notion MCP server to be configured. The MCP server provides OAuth-based authentication and direct Notion API access.

**MCP Server**: `@notionhq/notion-mcp-server` or hosted at `https://mcp.notion.com/mcp`

## Procedure

When the user requests to upload markdown files to Notion, follow this procedure:

### Step 1: Gather Upload Parameters

Ask the user for (if not already provided):

1. **Target Notion Location**:
   - Notion page URL (e.g., `https://www.notion.so/workspace/Page-abc123`)
   - Page ID (e.g., `abc123def456`)
   - Database ID (if creating entries)

2. **Files to Upload**:
   - Single file path
   - Multiple file paths
   - Directory glob pattern (e.g., `docs/*.md`)

3. **Upload Preferences** (use defaults if not specified):
   - **For multiple files**: Create subpages OR combine into single page? (default: ask user)
     - **Subpages mode**: Each file becomes a separate child page
     - **Combined mode**: All files merged into single page with sections
   - **For Mermaid diagrams** (.mmd files): Always embed as code blocks, never as separate pages
   - Page title format (default: use first H1 or filename)
   - Overwrite existing pages? (default: ask user)

### Step 2: Prepare Files

1. **Expand glob patterns** to actual file list using Glob tool
2. **Verify all files exist** and are readable using Read tool
3. **Show file list** to user and confirm:
   ```
   Ready to upload 3 files to Notion:
   ├─ docs/01-system-context.md
   ├─ docs/02-container-architecture.md
   └─ docs/04-sequence-diagram.md

   Target: https://notion.so/workspace/Architecture-abc123
   Create subpages: Yes

   Proceed with upload?
   ```

### Step 3: Validate Target Location

Use Notion MCP tools to verify the target:

- Call `mcp__notion__search_content` to find the page, OR
- Call `mcp__notion__get_page` with the page ID
- Confirm the page exists and is accessible
- Extract the parent page ID for creating subpages

### Step 4: Determine Upload Strategy

Check file types and user preferences:

**Strategy A: Mermaid Diagrams (.mmd files)**
- Always use "Combined mode" - embed all diagrams in a single page
- Each diagram becomes a section with heading + Mermaid code block
- Never create separate pages for diagrams

**Strategy B: Regular Markdown - Subpages Mode**
- Create separate child page for each file
- Full markdown conversion for each page

**Strategy C: Regular Markdown - Combined Mode**
- Merge all files into single page with section dividers
- Preserve original structure from each file

### Step 5: Process Files Based on Strategy

#### Strategy A: Mermaid Diagrams (Combined Mode)

When uploading .mmd files:

1. **Read all files** using Read tool
2. **For the target page**, append blocks in this structure:
   ```
   For each .mmd file:
     - heading_2: "<diagram-title>" (extracted from first H1 or filename)
     - paragraph: "<description>" (if file has text before mermaid code)
     - code block: language="mermaid", content=<diagram code>
     - divider (optional separator between diagrams)
   ```

3. **Extract Mermaid content**:
   - **If file is wrapped in fence** (` ```mermaid ... ``` `): Extract only the code inside the fence
   - **If file is pure Mermaid syntax** (no fence): Use entire file content as-is
   - **Preserve all comments** (lines starting with `%%`)
   - **Preserve all formatting** (whitespace, indentation, blank lines)
   - **Extract title**: Look for first `%%` comment or H1 (`# Title`), or use filename

4. **Use `mcp__notion__append_blocks`** to add all diagram sections to target page

5. **Track result**:
   ```typescript
   {
     mode: "combined_mermaid",
     files_processed: 9,
     blocks_added: 27,  // 3 blocks per diagram (heading, code, divider)
     page_url: "<target-page-url>"
   }
   ```

#### Strategy B: Regular Markdown - Subpages Mode

For each markdown file (process up to 3 files in parallel):

##### B.1 Read and Parse Markdown

1. **Read file** using Read tool
2. **Extract title**:
   - First `# Heading` in file, OR
   - YAML frontmatter `title:` field, OR
   - Filename without extension
3. **Parse content** into sections (see detailed conversion below)

##### B.2 Create Notion Page

Use `mcp__notion__create_page` with:
```json
{
  "parent_id": "<target-page-id>",
  "title": "<extracted-title>",
  "properties": {
    "Source": "<original-filename>",
    "Uploaded": "<current-date>"
  }
}
```

Save the returned `page_id` and `page_url` for this file.

##### B.3 Upload Content (see Step 6 below)

#### Strategy C: Regular Markdown - Combined Mode

1. **Read all files** using Read tool
2. **For the target page**, append all content with section dividers:
   ```
   For each file:
     - divider (if not first file)
     - heading_2: "<file-title>"
     - <all content from file converted to blocks>
   ```
3. **Use `mcp__notion__append_blocks`** to add all sections

### Step 6: Convert Markdown to Notion Blocks

Transform markdown elements to Notion block format:

**Markdown → Notion Block Mapping**:

| Markdown | Notion Block Type | Notes |
|----------|------------------|-------|
| `# Header` | `heading_1` | Page title level |
| `## Header` | `heading_2` | Section headers |
| `### Header` | `heading_3` | Subsections |
| Paragraph | `paragraph` | Plain text with rich text formatting |
| `- Item` | `bulleted_list_item` | Handle indentation for nesting (max 2 levels) |
| `1. Item` | `numbered_list_item` | Preserve numbering |
| `` `code` `` | Inline code in paragraph rich text |
| ` ```lang\n...\n``` ` | `code` | Preserve language for syntax highlighting |
| `> Quote` | `quote` | Blockquotes |
| `---` | `divider` | Horizontal rule |
| `[ ] Task` | `to_do` (checked: false) | Checkboxes |
| `[x] Task` | `to_do` (checked: true) | Completed tasks |
| Tables | `table` | Convert to Notion table blocks |
| `[text](url)` | Rich text with `link` annotation | Preserve hyperlinks |
| `**bold**` | Rich text with `bold: true` | Bold formatting |
| `*italic*` | Rich text with `italic: true` | Italic formatting |
| `~~strike~~` | Rich text with `strikethrough: true` | Strikethrough |

**Special Handling**:

1. **Nested Lists**: Parse indentation (2 or 4 spaces) and create proper parent-child relationships
2. **Code Blocks**: Extract language identifier for syntax highlighting (python, javascript, bash, etc.)
3. **Empty Lines**: Use to separate blocks appropriately
4. **Links**: Preserve URLs in rich text annotations

### Step 7: Upload Blocks in Batches

Use `mcp__notion__append_blocks` to add content:

- **Batch size**: Maximum 100 blocks per request (Notion API limit)
- **Delay between batches**: 100ms to avoid rate limits
- **For each batch**:
  ```json
  {
    "page_id": "<page-id>",
    "blocks": [<array-of-notion-blocks>]
  }
  ```

### Step 8: Track Results

Record the outcome per file (Subpages mode) or overall (Combined mode):

**For Subpages Mode:**
```typescript
{
  filename: string,
  status: "success" | "error",
  page_url?: string,
  page_id?: string,
  blocks_uploaded?: number,
  error_message?: string,
  error_code?: string
}
```

**For Combined Mode (Mermaid):**
```typescript
{
  mode: "combined_mermaid",
  files_processed: number,
  blocks_added: number,
  diagrams: [
    { filename: string, title: string, status: "success" | "error" }
  ],
  page_url: string
}
```

**Critical**: If this file fails, **continue processing other files**. Each file upload is isolated.

### Step 9: Verify Uploads

For each successfully created page:

1. Call `mcp__notion__get_page` to retrieve the page
2. Verify the block count matches expected
3. Check first and last blocks are present
4. Report any discrepancies

### Step 10: Report Comprehensive Results

Display a detailed summary based on upload mode:

**For Mermaid Diagrams (Combined Mode):**

```
📤 Notion Upload Complete

✅ Successfully embedded 9 Mermaid diagrams in single page

Page: https://notion.so/workspace/Architecture-Diagrams-abc123

Diagrams added:
├─ 01-system-context.mmd → "System Context Diagram" ✅
├─ 02-container-architecture.mmd → "Container Architecture" ✅
├─ 04-sequence-task-execution.mmd → "Task Execution Sequence" ✅
├─ 05-sequence-multi-agent.mmd → "Multi-Agent Coordination" ✅
├─ 06-state-workflow.mmd → "Workflow State Machine" ✅
├─ 07-deployment-development.mmd → "Development Deployment" ✅
├─ 08-deployment-production.mmd → "Production Deployment" ✅
├─ 09-class-diagram.mmd → "Class Diagram" ✅
└─ 10-activity-diagram.mmd → "Activity Diagram" ✅

Total blocks added: 27 (3 per diagram: heading + code block + divider)

💡 Tip: View diagrams in Notion by switching code blocks to "Preview" mode
```

**For Subpages Mode:**

```
📤 Notion Upload Complete

✅ Successfully uploaded: 2/3 files

┌─ File: 01-system-context.md
│  Status: ✅ Success
│  Page: https://notion.so/workspace/System-Context-abc123
│  Blocks: 15 uploaded
│  Title: "System Context Diagram"
│
├─ File: 02-container-architecture.md
│  Status: ✅ Success
│  Page: https://notion.so/workspace/Container-Architecture-def456
│  Blocks: 23 uploaded
│  Title: "Container Architecture"
│
└─ File: 04-sequence-diagram.md
   Status: ❌ Failed
   Error: Rate limit exceeded (HTTP 429)
   Retry: Recommended in 60 seconds

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

❌ Failed uploads (1):
• 04-sequence-diagram.md: Rate limit exceeded

Would you like me to retry the failed uploads?
```

### Step 11: Handle Failures

For any failed uploads, offer these options:

1. **Retry immediately**: Attempt failed files again now
2. **Retry with delay**: Wait for rate limit cooldown (60s)
3. **Skip**: Continue without these files
4. **Show details**: Display full error for manual debugging

## Error Handling

### Per-File Error Isolation

**Critical Principle**: Each file upload is independent. If file A fails, files B and C must continue.

Track errors individually:
```
errors_by_file = {
  "file1.md": {
    "phase": "block_conversion",
    "error": "Invalid table structure at line 45",
    "block_index": 12
  },
  "file2.md": {
    "phase": "api_call",
    "error": "Rate limit exceeded",
    "retry_after": 60
  }
}
```

### Common Errors and Solutions

| Error Code | Cause | Solution |
|-----------|-------|----------|
| `401 Unauthorized` | Invalid or expired OAuth | Ask user to re-authenticate with Notion MCP |
| `404 Not Found` | Invalid parent page ID | Verify target location exists; ask user for correct URL |
| `429 Too Many Requests` | Rate limit hit | Wait 60s, retry with exponential backoff (60s, 120s, 240s) |
| `400 Bad Request` | Invalid block structure | Log which block failed, skip it, continue with remaining blocks |
| `500 Internal Server Error` | Notion API temporary issue | Retry up to 3 times with 5s delay between attempts |
| `Network Error` | Connection issue | Retry immediately (max 3 attempts) |

### Retry Strategy

1. **Network/500 errors**: Immediate retry (max 3 attempts, 5s between)
2. **Rate limits (429)**: Exponential backoff (60s → 120s → 240s)
3. **Validation errors (400)**: Skip problematic block, continue with rest
4. **Auth errors (401)**: Stop all uploads, request re-authentication

## Concurrency and Performance

### Parallel Processing

- **Max concurrent file uploads**: 3 files at once
- **Rationale**: Balance between speed and rate limit avoidance
- **Implementation**: Process files in batches of 3

### Batch Upload Strategy

- **Blocks per batch**: 100 (Notion API limit)
- **Delay between batches**: 100ms minimum
- **Timeout per file**: 5 minutes max
- **Progress updates**: Every 10 blocks uploaded

### Progress Indicator

For large uploads (>5 files), show real-time progress:
```
Uploading files to Notion... [████████░░] 8/10 complete

Currently uploading:
├─ 08-deployment.md [██████████░░░░░] 120/200 blocks
├─ 09-class-diagram.md [███░░░░░░░░░░] 45/180 blocks
└─ 10-activity.md [pending]
```

## Markdown to Notion Block Conversion Details

### Headers

```markdown
# Main Title       → heading_1 (rarely used, typically page title)
## Section         → heading_2 (primary sections)
### Subsection     → heading_3 (subsections)
```

### Lists

**Simple Bulleted List**:
```markdown
- Item 1
- Item 2
```
→ Two `bulleted_list_item` blocks

**Nested List** (max 2 levels in Notion):
```markdown
- Parent item
  - Child item 1
  - Child item 2
- Another parent
```
→ Create parent `bulleted_list_item` with children array

**Numbered List**:
```markdown
1. First
2. Second
3. Third
```
→ Three `numbered_list_item` blocks

### Code Blocks

**Inline Code**:
```markdown
Use the `create_page` function
```
→ `paragraph` block with rich text annotation `code: true`

**Fenced Code Block**:
````markdown
```python
def hello():
    print("Hello")
```
````
→ `code` block with `language: "python"` and plain text content

**Supported Languages**: python, javascript, typescript, bash, shell, json, yaml, xml, sql, go, rust, java, c, cpp, etc.

### Tables

```markdown
| Column 1 | Column 2 |
|----------|----------|
| Value 1  | Value 2  |
```

→ `table` block with:
- `table_width`: number of columns
- `children`: array of `table_row` blocks
- Each row contains `cells` array with rich text

### Rich Text Formatting

Preserve all inline formatting:

```markdown
This is **bold**, *italic*, ~~strikethrough~~, and `code` with a [link](https://example.com).
```

→ `paragraph` block with rich text array:
```json
[
  {"text": "This is ", "annotations": {}},
  {"text": "bold", "annotations": {"bold": true}},
  {"text": ", ", "annotations": {}},
  {"text": "italic", "annotations": {"italic": true}},
  {"text": ", ", "annotations": {}},
  {"text": "strikethrough", "annotations": {"strikethrough": true}},
  {"text": ", and ", "annotations": {}},
  {"text": "code", "annotations": {"code": true}},
  {"text": " with a ", "annotations": {}},
  {"text": "link", "annotations": {}, "href": "https://example.com"},
  {"text": ".", "annotations": {}}
]
```

## Advanced Features

### Smart Title Extraction

Priority order for page title:
1. First `# Heading` in markdown
2. YAML frontmatter `title:` field (if present)
3. Filename without extension (fallback)

### Handling Large Files

For files >1000 lines or >100 blocks:
1. Upload in batches of 100 blocks
2. Show progress: "Uploading 300/500 blocks..."
3. Allow user to cancel if needed
4. Estimate time remaining based on upload speed

### Mermaid Diagram Support

**IMPORTANT**: Notion supports Mermaid natively through code blocks.

**For .mmd files**, create this Notion block structure:
```json
{
  "type": "code",
  "code": {
    "language": "mermaid",
    "rich_text": [
      {
        "type": "text",
        "text": {
          "content": "graph TD\n    A --> B\n    B --> C"
        }
      }
    ]
  }
}
```

**Notion will automatically render** the Mermaid code as an interactive diagram.

**Example structure for multiple diagrams**:
1. `heading_2`: "System Context Diagram"
2. `code` block: language="mermaid", content=<diagram-code>
3. `divider`
4. `heading_2`: "Container Architecture"
5. `code` block: language="mermaid", content=<diagram-code>
6. (repeat for all diagrams...)

### Creating Table of Contents

For documents with multiple H2 headers, offer to add TOC:
1. Use Notion's `table_of_contents` block type
2. Place at top of page after title
3. Automatically links to all headings

## Usage Examples

### Example 1: Single File to Existing Page

**User**: "Upload docs/architecture.md to https://notion.so/workspace/Docs-abc123"

**Procedure**:
1. Read docs/architecture.md
2. Verify Notion page exists (search_content or get_page)
3. Extract title from first H1
4. Create new child page under Docs-abc123
5. Convert and upload all blocks
6. Report success with page URL

### Example 2: Multiple Mermaid Diagrams (Combined Mode)

**User**: "Upload all mermaid diagrams to my Architecture page: docs/diagrams/mermaid/*.mmd"

**Procedure**:
1. Expand glob → find 9 .mmd files
2. Detect .mmd extension → automatically use Combined mode
3. Show list, confirm with user
4. Verify Architecture page exists
5. Read all 9 files
6. For each file:
   - Extract title (from first H1 comment or filename)
   - Extract mermaid code
   - Create section: heading_2 + code block (language="mermaid")
7. Append all blocks to Architecture page in single batch
8. Report success with page URL and diagram count

### Example 3: Handling Failures Gracefully

**User**: "Upload docs/*.md to page-id-123"

**Scenario**: 10 files, file #5 hits rate limit

**Procedure**:
1. Files 1-4 upload successfully in parallel (batch 1)
2. Files 5-7 start uploading (batch 2)
3. File 5 fails with 429 error → record error, continue
4. Files 6-7 complete successfully
5. Files 8-10 upload successfully (batch 3)
6. Report: 9/10 succeeded, show file 5 error
7. Offer to retry file 5 after 60s

## MCP Tools Used

This skill leverages these Notion MCP server tools:

| Tool | Purpose | When Used |
|------|---------|-----------|
| `mcp__notion__search_content` | Find pages by title/URL | Validate target location |
| `mcp__notion__get_page` | Retrieve page details | Verify page exists, get structure |
| `mcp__notion__create_page` | Create new page | For each uploaded file |
| `mcp__notion__append_blocks` | Add content blocks | Upload markdown content |
| `mcp__notion__get_blocks` | Retrieve page blocks | Verify upload succeeded |

## Requirements

1. **Notion MCP Server** must be configured and authenticated
2. **OAuth Access**: User must grant permission to the target workspace
3. **Write Permission**: User must have edit access to target location
4. **File Access**: Markdown files must be readable in the file system

## Troubleshooting

### "Cannot find page"
- Verify the Notion URL or page ID is correct
- Check OAuth access to the workspace
- Try using search_content to find the page

### "Rate limit exceeded"
- Wait 60 seconds before retrying
- Reduce concurrency (upload 1 file at a time)
- Contact user: their workspace may have hit daily limits

### "Invalid block structure"
- Check markdown syntax in source file
- Look for unsupported elements (e.g., HTML tags)
- Skip problematic blocks, continue with rest

### "Authentication failed"
- Notion MCP server not configured
- OAuth token expired → ask user to re-authenticate
- Workspace access revoked → user needs to grant access again

## Performance Expectations

**Typical Upload Speeds**:
- Small file (50 blocks): ~5 seconds
- Medium file (200 blocks): ~15 seconds
- Large file (500 blocks): ~45 seconds

**Concurrent Upload Example**:
- 9 files, ~100 blocks each
- 3 parallel uploads
- Total time: ~45 seconds (vs 90s sequential)

## Output Format

Always provide structured output showing:
1. Total files processed
2. Success count
3. Per-file details (title, URL, blocks, status)
4. Failed files with error details
5. Next steps (retry options)

This creates transparency and allows users to verify results easily.
