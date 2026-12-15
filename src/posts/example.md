---
title: Example post
description: An example that shows the format of a post. Copy it to start a real one, then delete it.
date: 2026-12-14
draft: true
---

This is an example, not a real post. It shows the format a post uses. Copy this file to start a new post, then delete it. While the front matter says `draft: true`, it shows only in `npm run dev` and is never built for the live site.

## The front matter

The block between the two `---` lines at the top of the file sets:

- the title, shown as the page heading;
- the description, shown in the post list, search results and share cards;
- the date, written as YYYY-MM-DD;
- `draft: true`, until the post is ready.

## The Markdown

A blank line starts a new paragraph, and a line starting with `##` starts a section. This is a [link to the home page](/), and this is a [link to another site](https://example.com).

A code block goes between three backticks, with the language after the first three:

```ts
const greeting = 'Hello'
console.log(greeting)
```

> A line starting with a greater-than sign is a quote.
