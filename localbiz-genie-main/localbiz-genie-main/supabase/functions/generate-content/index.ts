import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GenerateContentRequest {
  businessType: string;
  marketingGoal: string;
  language: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { businessType, marketingGoal, language }: GenerateContentRequest = await req.json()
    
    const apiKey = Deno.env.get('OPENAI_API_KEY')
    if (!apiKey) {
      throw new Error('OpenAI API key not configured')
    }

    const prompt = `Create a compelling social media marketing post for a ${businessType} in India with the following details:
    
    Business: ${businessType}
    Marketing Goal: ${marketingGoal}
    Language: ${language}
    
    Requirements:
    - Write an engaging, culturally appropriate post for Indian audiences
    - Include emotional appeal and local context
    - Keep it concise but impactful (2-3 sentences max)
    - Make it feel authentic and personal
    - Include call-to-action
    
    Also provide 5 relevant hashtags that would work well for this business and promotion in India.
    
    Format your response as JSON:
    {
      "content": "Your marketing post here",
      "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5"]
    }`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a marketing expert specializing in local Indian businesses. Create authentic, culturally relevant marketing content.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Failed to generate content')
    }

    const data = await response.json()
    const generatedText = data.choices[0]?.message?.content

    if (!generatedText) {
      throw new Error('No content generated')
    }

    // Parse the JSON response
    let parsedContent
    try {
      parsedContent = JSON.parse(generatedText)
    } catch (parseError) {
      // Fallback parsing if JSON is malformed
      const lines = generatedText.split('\n').filter(line => line.trim())
      const content = lines.find(line => !line.startsWith('#'))?.trim() || generatedText
      const hashtags = lines.filter(line => line.startsWith('#')).slice(0, 5)
      
      parsedContent = {
        content: content,
        hashtags: hashtags.length > 0 ? hashtags : ['#LocalBusiness', '#India', '#Promotion', '#Sale', '#ShopLocal']
      }
    }

    // Translate to Tamil if requested
    if (language === 'tamil') {
      parsedContent.content = await translateToTamil(parsedContent.content, apiKey)
    }

    return new Response(JSON.stringify(parsedContent), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error) {
    console.error('Error generating content:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

async function translateToTamil(text: string, apiKey: string): Promise<string> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a professional translator. Translate the given English text to Tamil while maintaining the marketing tone and cultural appropriateness for Indian audiences.'
          },
          {
            role: 'user',
            content: `Translate this marketing text to Tamil: "${text}"`
          }
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    })

    if (!response.ok) {
      console.warn('Translation failed, using English content')
      return text
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || text

  } catch (error) {
    console.warn('Translation error, using English content:', error)
    return text
  }
}