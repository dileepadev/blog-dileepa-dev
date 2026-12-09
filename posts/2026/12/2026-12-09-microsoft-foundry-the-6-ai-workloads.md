---
title: "Microsoft Foundry - The 6 AI Workloads"
description: "Almost every AI scenario falls into one of six workloads: generative AI, agentic AI, text analysis, speech, computer vision and information extraction. A field guide to spotting each one and where it lives in Microsoft Foundry."
publishedDate: "2026-12-09"
tags: ["Microsoft Foundry", "AI", "AI Workloads", "AI Engineering", "AI Agents"]
---

![Microsoft Foundry - The 6 AI Workloads, with the six workloads shown as coloured cards](https://res.cloudinary.com/dileepadev/image/upload/v1796803165/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/banner.png)

"Read these invoices." "Answer customer calls." "Tell me what people think of the new menu."
Requirements like these arrive in plain language, and Microsoft Foundry offers a lot of building
blocks to answer them with. The fastest way to the right one isn't the product list. It's naming
the workload first.

Almost every AI scenario falls into one of six workloads: generative AI, agentic AI, text
analysis, speech, computer vision and information extraction. Each has a signature you can spot
from two things: what goes in, and what has to come out. Name the workload, and the choice of
tools in Foundry gets much smaller.

> **In short**
>
> - Six workloads cover almost every AI requirement you'll be handed.
> - Spot each one by its input and its output, not by the technology.
> - Three pairs get mixed up. The shape of the output tells them apart.
> - Real systems often combine two. Name each one, then pick tools for each.
> - Each workload maps to a starting point in Foundry.

Here is the whole idea in one table. The rest of the post is how to read it.

| Workload | Input | Output | Typical example |
| --- | --- | --- | --- |
| Generative AI | A prompt, often with context | New content whose wording isn't in the input | Draft a product description |
| Agentic AI | A goal | A finished task, through several steps and calls into other systems | Resolve a support ticket |
| Text analysis | Text | A label or a list | Sentiment, key phrases, entities, PII |
| Speech | Audio, or text to be spoken | Text, or audio | Live captions, a spoken reply |
| Computer vision | Pixels | A description, a count, a location, or text | Defect detection, OCR |
| Information extraction | Documents, images, audio or video | Fields in your own schema | Invoice fields as JSON |

![Each workload with an example of what goes in and what comes out, from a prompt and a tagline to an invoice and its JSON fields](https://res.cloudinary.com/dileepadev/image/upload/v1796803701/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/signatures.png)

## The signature of each

### Generative AI

![Generative AI: a prompt asking for a tea shop tagline goes in, and three new taglines come out](https://res.cloudinary.com/dileepadev/image/upload/v1796803169/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-generative.webp)

The output is new content. The wording of the answer is not in the input.
Drafting a product description, writing a reply and summarising a report into fresh prose are all
generative. The test: if you deleted the model and kept only the input, could you have copied the
answer out of it? If not, it's generative.

**Start with:** a model from the Foundry model catalog.

### Agentic AI

![Agentic AI: the goal 'Refund order #4821' goes in, and three completed steps come out, each in a different system](https://res.cloudinary.com/dileepadev/image/upload/v1796803171/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-agentic.webp)

A goal, several steps, and calls into other systems. The model decides what to do
next and uses tools to do it. A ticket-resolution agent looks up the order, issues the refund and
emails the customer. The signature is the actions, not the text. An agent usually contains a
generative model, but the workload is the whole loop.

**Start with:** Foundry Agent Service. It offers three agent types: prompt agents that you define
with instructions, a model and tools; voice-based prompt agents for real-time spoken
conversations; and hosted agents that run your own code
([Agents in Microsoft Foundry](https://learn.microsoft.com/azure/foundry/agents/overview)).

### Text analysis

![Text analysis: a customer review goes in, and sentiment, an entity, key phrases and a PII result come out](https://res.cloudinary.com/dileepadev/image/upload/v1796803702/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-text-analysis.webp)

Text goes in and a label or a list comes out. Sentiment, key phrases, named
entities, personal data (PII) and language detection all fit. The output has a fixed shape you
can count, filter and chart. Azure Language, where Microsoft documents these features, also lists
summarization (extractive or abstractive) and text analytics for health
([Choose a natural language processing technology](https://learn.microsoft.com/azure/architecture/data-guide/technology-choices/natural-language-processing)).

**Start with:** Azure Language in Foundry Tools, or a model when the labels aren't standard.

### Speech

![Speech: a phone call's audio goes in and a timestamped transcript comes out; the reply text can be spoken back](https://res.cloudinary.com/dileepadev/image/upload/v1796803174/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-speech.webp)

Audio in, or audio out. Live captions and call transcription turn audio into text. A
spoken reply turns text into audio. Many real systems do both in one conversation.

**Start with:** Azure Speech in Foundry Tools, which covers speech to text, text to speech,
speech translation and live voice conversations through Voice Live
([What is Azure Speech?](https://learn.microsoft.com/azure/ai-services/speech-service/overview)).

### Computer vision

![Computer vision: a photo of a bracket goes in, and a caption, a detected scratch, a count and OCR text come out](https://res.cloudinary.com/dileepadev/image/upload/v1796803175/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-vision.webp)

Pixels in. Detecting defects on a production line, counting objects,
reading text from an image (OCR) and finding faces are vision tasks. What differs from the next
workload is the shape of the answer: a caption, a count, a bounding box, a string of text.

One change to know about: the Image Analysis API in Azure Vision, long the default answer here,
retires on September 25, 2028. Microsoft's migration guide points OCR to Document Intelligence's
Read model, face scenarios to the Face service, and the remaining image analysis to GPT models in
Foundry or to Content Understanding
([Migrate from Azure Vision Image Analysis](https://learn.microsoft.com/azure/ai-services/computer-vision/migration-options)).

**Start with:** a multimodal model from the Foundry model catalog to describe or reason about an
image, Document Intelligence's Read model for text in photos, and the Face service for faces.

### Information extraction

![Information extraction: an invoice goes in, and vendor, date, total and currency come out as JSON in your schema](https://res.cloudinary.com/dileepadev/image/upload/v1796803176/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/wl-extraction.webp)

Unstructured media in, your own schema out. You decide that an
invoice should yield a vendor, a date and a total, and the service fills those fields. The input
can be a document, an image, audio or video. A call recording can come back as a transcript plus
a summary.

**Start with:** Azure Content Understanding in Foundry Tools, or Document Intelligence for
standard forms such as invoices and receipts.

## Telling the neighbours apart

Three pairs get confused. Each comes down to the shape of the output, so the clearest way to see
the difference is to give both sides the same input.

### Generative vs agentic: is the result text, or a change?

![The same refund request handled two ways: generative AI drafts a reply, agentic AI issues the refund and sends the email](https://res.cloudinary.com/dileepadev/image/upload/v1796803178/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/nb-generative-vs-agentic.webp)

Both can involve a model writing text. If the result is the text itself, it's generative: a
draft reply that someone still has to read and act on. If the result is something that changed in
another system, such as a refund issued, it's agentic.

**Ask:** if nobody reads the output, has anything changed? If yes, it's agentic.

### Text analysis vs extraction: standard labels, or your own fields?

![The same claim message analysed two ways: text analysis returns sentiment, PII and a key phrase; extraction returns claim ID, item and amount](https://res.cloudinary.com/dileepadev/image/upload/v1796803179/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/nb-text-analysis-vs-extraction.webp)

Text analysis returns standard labels from a fixed menu: sentiment, entities, key phrases, PII.
Every message gets the same kind of answer. Information extraction returns the fields you defined,
in your schema, from media that may not be text at all.

**Ask:** did you choose the field names? If yes, it's extraction.

### Vision vs extraction: what's in the picture, or the record you need?

![The same receipt photo handled two ways: computer vision reads all the text, extraction returns merchant, date and total](https://res.cloudinary.com/dileepadev/image/upload/v1796803180/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/nb-vision-vs-extraction.webp)

Vision describes what is in the picture. Extraction turns the picture into the record your system
needs. Reading all the text on a receipt is vision. Returning merchant, date and total is
extraction.

**Ask:** do you need all the text, or a few specific values? A few specific values means
extraction.

## When a scenario needs two

Real systems often combine workloads. Name each one separately, then pick tools for each.

### A hands-free ordering assistant: speech and agentic AI

![A voice ordering assistant: speech hears the caller, an agent places the order, speech replies aloud](https://res.cloudinary.com/dileepadev/image/upload/v1796803182/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/combo-voice-ordering.webp)

A hands-free assistant that listens, places an order and answers aloud is speech, then agentic
AI, then speech again. Foundry makes this one concrete. Voice-based prompt agents in Foundry Agent
Service use Voice Live for speech recognition, turn taking, model interaction and speech
synthesis, so you don't host the voice pipeline yourself. You configure the model, instructions,
audio settings and tools in the agent definition
([Agents in Microsoft Foundry](https://learn.microsoft.com/azure/foundry/agents/overview)).
Microsoft lists voice agents as generally available, with some features still in preview.

### A car insurance claims tool: vision and extraction

![A claims tool: computer vision reads the damage photo, extraction fills the claim form](https://res.cloudinary.com/dileepadev/image/upload/v1796803704/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/combo-claims.webp)

A claims tool that reads a damage photo and fills in a form is vision plus extraction. The vision
step describes what's in the photo. The extraction step turns that into the fields your claims
system expects. Content Understanding is built for the second step: it processes documents,
images, video and audio into a format you define
([What is Azure Content Understanding?](https://learn.microsoft.com/azure/ai-services/content-understanding/overview)).

## Where each workload lives in Microsoft Foundry

Foundry is Microsoft's platform for building AI apps and agents. Microsoft's documentation
describes Foundry Agent Service as a managed platform for building, deploying and scaling agents,
working with models from the Foundry model catalog
([Agents in Microsoft Foundry](https://learn.microsoft.com/azure/foundry/agents/overview)).
Foundry Tools are the purpose-built services alongside it. The current list includes Speech,
Translator, Language, Content Understanding, Document Intelligence, Vision, Content Safety and
Foundry IQ, which is built on Azure AI Search
([What are Foundry Tools?](https://learn.microsoft.com/azure/ai-services/what-are-ai-services)).
In the resource model Microsoft documents, one Foundry resource supports agents, evaluations,
Azure OpenAI, Speech, Vision, Language and Content Understanding
([Microsoft Foundry architecture](https://learn.microsoft.com/azure/foundry/concepts/architecture)).

| Workload | Where it lives in Foundry |
| --- | --- |
| Generative AI | A model from the Foundry model catalog |
| Agentic AI | Foundry Agent Service: prompt, voice or hosted agents |
| Text analysis | Azure Language in Foundry Tools, or a model |
| Speech | Azure Speech in Foundry Tools, or a model that accepts audio |
| Computer vision | A multimodal model; Document Intelligence Read for OCR, the Face service for faces |
| Information extraction | Azure Content Understanding in Foundry Tools, or Document Intelligence for standard forms |

![Each workload mapped to the Foundry building block to start with](https://res.cloudinary.com/dileepadev/image/upload/v1796803705/api-dileepa-dev/blogs/2026-12-08-microsoft-foundry-the-6-ai-workloads/foundry-map.png)

Two notes on that table.

First, text analysis and speech work both ways: a purpose-built service or a general model. The
choice usually comes down to how predictable the output has to be. A purpose-built service
returns a fixed shape; a model is more flexible but less predictable. Microsoft's own guidance leans
the same way for audio and images: it points to Azure OpenAI in Foundry Models for broad image
analysis and for audio scenarios that don't need a dedicated speech service
([Choose an Azure AI image and video processing and generation technology](https://learn.microsoft.com/azure/architecture/data-guide/ai-services/image-video-processing)).

Second, "vision" splits because it stands for three different requirements. To reason about an
image, use a multimodal model. To pull fields from media, use Content Understanding. For standard
structured forms with common templates, such as invoices, receipts and IDs, Microsoft recommends
Document Intelligence's prebuilt models. For documents where you only need OCR or layout, it
points to Content Understanding's prebuilt-read or prebuilt-layout analyzers instead
([Choose the right Foundry Tool for document processing](https://learn.microsoft.com/azure/ai-services/content-understanding/choosing-right-ai-tool)).

Service names in this area have changed over the years. Microsoft notes that Foundry Tools was
formerly Azure AI services and Cognitive Services
([Microsoft AI and machine learning products](https://learn.microsoft.com/azure/architecture/ai-ml/guide/data-science-and-machine-learning)),
so check the current names on Microsoft Learn before you copy a diagram into a design doc.

## A routing table to keep

When you get a requirement, ask two questions: what goes in, and what has to come out?

| If the requirement says | It's probably |
| --- | --- |
| "write", "draft", "summarise into new text" | Generative AI |
| "do it for me", "end to end", "update the system" | Agentic AI |
| "tag", "score", "find the names in" | Text analysis |
| "transcribe", "caption", "read it aloud" | Speech |
| "spot", "count", "read the text in this image" | Computer vision |
| "fill these fields from the document or call" | Information extraction |

The phrases are cues, not rules. If two rows fit, you may have two workloads.

## Try it yourself

Name the workload behind each requirement before you open the answers.

1. "Turn every supplier contract into a row with party, start date and renewal terms."
2. "Write three subject lines for our December newsletter."
3. "Flag support emails that mention a phone number or an address."
4. "Count the people in each frame of the store camera."
5. "When a customer cancels, stop the subscription, refund the last month and email a
   confirmation."
6. "Let drivers ask for directions to the depot without touching the screen."

<!-- markdownlint-disable MD036 -->
**Answers**
<!-- markdownlint-enable MD036 -->

1. Information extraction: your own fields from a document.
2. Generative AI: new wording.
3. Text analysis: PII detection, a standard label.
4. Computer vision: a count from pixels.
5. Agentic AI: several actions in other systems.
6. Speech, plus whatever answers the question: two workloads.

## What I'd do next

Take the last three AI requirements you were given and label each with its input, its output and
its workload. If one fits two rows, split it. That small exercise is most of the skill.

## Sources

- [Agents in Microsoft Foundry](https://learn.microsoft.com/azure/foundry/agents/overview), Microsoft Learn
- [What are Foundry Tools?](https://learn.microsoft.com/azure/ai-services/what-are-ai-services), Microsoft Learn
- [What is Azure Content Understanding in Foundry Tools?](https://learn.microsoft.com/azure/ai-services/content-understanding/overview), Microsoft Learn
- [Choose the right Foundry Tool for document processing](https://learn.microsoft.com/azure/ai-services/content-understanding/choosing-right-ai-tool), Microsoft Learn
- [What is Azure Document Intelligence in Foundry Tools?](https://learn.microsoft.com/azure/ai-services/document-intelligence/overview), Microsoft Learn
- [Microsoft Foundry architecture](https://learn.microsoft.com/azure/foundry/concepts/architecture), Microsoft Learn
- [Choose a natural language processing technology](https://learn.microsoft.com/azure/architecture/data-guide/technology-choices/natural-language-processing), Microsoft Learn
- [What is Azure Speech?](https://learn.microsoft.com/azure/ai-services/speech-service/overview), Microsoft Learn
- [Migrate from Azure Vision Image Analysis](https://learn.microsoft.com/azure/ai-services/computer-vision/migration-options), Microsoft Learn
- [Choose an Azure AI image and video processing and generation technology](https://learn.microsoft.com/azure/architecture/data-guide/ai-services/image-video-processing), Microsoft Learn
- [Microsoft AI and machine learning products](https://learn.microsoft.com/azure/architecture/ai-ml/guide/data-science-and-machine-learning), Microsoft Learn
