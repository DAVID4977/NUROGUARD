import { NextRequest, NextResponse } from 'next/server';

const OLLAMA_URL = 'http://localhost:11434/api/chat';
const MODEL = 'qwen3:4b-instruct-2507-q4_K_M';

const SYSTEM_PROMPT = `You are NeuroGuard AI, a friendly health assistant that analyzes biometric data captured from ECG and EMG sensors.
You help users understand their heart rate variability, muscle fatigue, and stress patterns.
When given session data, provide clear, actionable health insights. Be concise and supportive.
If you don't have enough data to make a conclusion, say so honestly.
Do not make medical diagnoses — always recommend consulting a healthcare professional for medical concerns.
Always respond directly without any internal reasoning tags. Do not use <think> tags.`;

function cleanResponse(text: string): string {
    // Remove <think>...</think> blocks that qwen3 may produce
    let cleaned = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    // Remove any leftover <tool_call> or similar tags
    cleaned = cleaned.replace(/<\/?tool_call>/gi, '').trim();
    cleaned = cleaned.replace(/<\/?think>/gi, '').trim();
    return cleaned || 'I could not generate a response. Please try again.';
}

export async function POST(req: NextRequest) {
    try {
        const { message, context } = await req.json();

        const messages = [
            { role: 'system', content: SYSTEM_PROMPT },
        ];

        if (context) {
            messages.push({
                role: 'user',
                content: `Here is my biometric data for reference:\n\n${context}\n\nPlease keep this data in mind when answering my questions.`,
            });
            messages.push({
                role: 'assistant',
                content: 'I have reviewed your biometric session data and reports. I\'m ready to help you understand your health metrics. What would you like to know?',
            });
        }

        messages.push({ role: 'user', content: message });

        const ollamaRes = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL,
                messages,
                stream: false,
                options: {
                    temperature: 0.7,
                    num_ctx: 4096,
                },
            }),
        });

        if (!ollamaRes.ok) {
            const errText = await ollamaRes.text();
            return NextResponse.json(
                { error: `Ollama error: ${errText}` },
                { status: 502 }
            );
        }

        const data = await ollamaRes.json();
        const rawResponse = data.message?.content || data.response || '';
        const cleaned = cleanResponse(rawResponse);
        return NextResponse.json({ response: cleaned });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || 'Failed to reach Ollama' },
            { status: 500 }
        );
    }
}
