import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export interface GenerateContentParams {
  businessType: string;
  marketingGoal: string;
  language: string;
}

export interface GeneratedContent {
  content: string;
  hashtags: string[];
}

export async function generateMarketingContent(params: GenerateContentParams): Promise<GeneratedContent> {
  const { businessType, marketingGoal, language } = params;
  
  try {
    const { data, error } = await supabase.functions.invoke('generate-content', {
      body: { businessType, marketingGoal, language }
    });

    if (error) {
      throw new Error(error.message || 'Failed to generate content');
    }

    return data;

  } catch (error: any) {
    console.error('Error generating content:', error);
    toast.error(error.message || 'Failed to generate marketing content');
    throw error;
  }
}

export async function aiGenerateText(prompt: string): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-generate', {
      body: { prompt }
    });

    if (error) {
      const status = (error as any)?.context?.response?.status ?? (error as any)?.status;
      let message = (error as any)?.message || 'Failed to generate text';
      const rawBody = (error as any)?.context?.body;
      if (rawBody) {
        try {
          const parsed = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
          if (parsed?.error) message = parsed.error;
        } catch {}
      }

      // Fallback: fetch the function directly to read its JSON body even on non-2xx
      if (!rawBody) {
        try {
          const SUPABASE_URL = 'https://ppufpemrywvsoleediww.supabase.co';
          const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwdWZwZW1yeXd2c29sZWVkaXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc2NDE3ODQsImV4cCI6MjA3MzIxNzc4NH0.BMV_Qy8GOTOGSIb3ejR4K7zJzJCIst-7pmZirjuxSsA';
          const resp = await fetch(`${SUPABASE_URL}/functions/v1/ai-generate`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ prompt }),
          });
          const fallbackBody = await resp.json().catch(() => ({}));
          if (fallbackBody?.error) {
            message = fallbackBody.error as string;
          }
          if (typeof fallbackBody?.text === 'string' || typeof fallbackBody?.content === 'string') {
            // The request actually succeeded; return the text immediately
            return (fallbackBody.text ?? fallbackBody.content) as string;
          }
        } catch { /* ignore */ }
      }

      if (status === 429) {
        message = 'OpenAI quota exceeded. Update billing or use another API key.';
      } else if (status === 401 || status === 403) {
        message = 'Invalid or unauthorized OPENAI_API_KEY.';
      } else if (status === 500) {
        message = 'AI service error. Please try again shortly.';
      }
      const full = status ? `[${status}] ${message}` : message;
      throw new Error(full);
    }

    // Handle 200-OK with error payload
    if ((data as any)?.error) {
      throw new Error((data as any).error as string);
    }

    const okText = (data as any)?.text ?? (data as any)?.content;
    if (!okText) {
      throw new Error('Empty response from ai-generate');
    }

    return okText as string;
  } catch (err: any) {
    console.error('ai-generate invocation failed:', err);
    toast.error(err?.message || 'Failed to generate text');
    throw err;
  }
}
