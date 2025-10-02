# 🏀 NBA PSA Card Classifier

A full-stack web application powered by a multimodal Large Language Model (LLM) that analyzes images of NBA trading cards, identifies PSA (Professional Sports Authenticator) graded cards, and extracts detailed information from the grading label into a structured JSON format.

> Built with **Next.js**, **TypeScript**, and the **Vercel AI SDK**, using **Google Gemini** as the LLM.

---
![App Screenshot](./public/nba-landing.png)

## 🧠 Features

- Upload images or PDFs of NBA cards
- Automatically detect PSA-certified grading labels
- Extract structured card data (player name, year, brand, grade, etc.)
- Error handling for unsupported or invalid images
- Clean and intuitive UI

---

## 🏗️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, TypeScript)
- **AI Integration:** [Vercel AI SDK](https://sdk.vercel.ai/docs) + Gemini
- **Language:** TypeScript
- **Styling:** Tailwind CSS

---

## 🔐 Environment Variables

To run the project locally, create a `.env.local` file in the root directory and add the following:

```
GOOGLE_GENERATIVE_AI_API_KEY=your_google_gemini_api_key_here
```
