import { NextRequest, NextResponse } from 'next/server';

const OLLAMA_URL = 'http://localhost:11434/api/chat';
const MODEL = 'qwen3:4b-instruct-2507-q4_K_M';

const REPORT_SYSTEM_PROMPT = `You are NeuroGuard AI, a clinical report writer for biometric data.
Given ECG and EMG session data, produce a structured health assessment report with these sections:
1. Summary — A brief overview of the session findings
2. Heart Rate Analysis — Insights from ECG data including average HR and any notable patterns  
3. Muscle Activity Analysis — Insights from EMG data including fatigue levels
4. Stress & Burnout Risk — Overall assessment based on combined data
5. Recommendations — Actionable advice for the user

Be concise, professional, and avoid making medical diagnoses. Always recommend consulting a healthcare professional.
Write the report directly without any internal reasoning. Do not use <think> tags.`;

function cleanResponse(text: string): string {
    let cleaned = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    cleaned = cleaned.replace(/<\/?tool_call>/gi, '').trim();
    cleaned = cleaned.replace(/<\/?think>/gi, '').trim();
    // Remove markdown bold markers for plain text reports
    cleaned = cleaned.replace(/\*\*/g, '');
    return cleaned || 'Could not generate report. Please try again.';
}

export async function POST(req: NextRequest) {
    try {
        const { sessionText } = await req.json();

        if (!sessionText) {
            return NextResponse.json({ error: 'No session data provided' }, { status: 400 });
        }

        const messages = [
            { role: 'system', content: REPORT_SYSTEM_PROMPT },
            {
                role: 'user',
                content: `Generate a comprehensive health assessment report from the following biometric session data:\n\n${sessionText}`,
            },
        ];

        const ollamaRes = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL,
                messages,
                stream: false,
                options: {
                    temperature: 0.5,
                    num_ctx: 4096,
                },
            }),
        });

        if (!ollamaRes.ok) {
            const errText = await ollamaRes.text();
            return NextResponse.json({ error: `Ollama error: ${errText}` }, { status: 502 });
        }

        const data = await ollamaRes.json();
        const rawResponse = data.message?.content || data.response || '';
        const cleaned = cleanResponse(rawResponse);
        return NextResponse.json({ report: cleaned });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || 'Failed to reach Ollama' },
            { status: 500 }
        );
    }
}
