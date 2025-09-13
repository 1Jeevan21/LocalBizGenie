import { useState } from "react";
import BusinessForm from "@/components/BusinessForm";
import OutputCard from "@/components/OutputCard";
import { GeneratedContent, aiGenerateText } from "@/services/openai";
import { toast } from "sonner";
import { Sparkles, Target, Globe } from "lucide-react";

const Index = () => {
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<string>("");

  const handleGenerate = async (formData: any) => {
    setIsLoading(true);
    setLanguage(formData.language);
    
    try {
      const prompt = `Create a compelling social media marketing post for a ${formData.businessType} in India.
Goal: ${formData.marketingGoal}
Language: ${formData.language}.
Keep it concise (2-3 sentences) with a clear call-to-action.`;
      const text = await aiGenerateText(prompt);
      setGeneratedContent({ content: text, hashtags: [] });
      toast.success("Content generated successfully!");
    } catch (error) {
      console.error("Generation failed:", error);
      // Error handling is done in the service
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <header className="bg-gradient-hero border-b border-border/20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                LocalBiz Genie
              </h1>
            </div>
            <p className="text-xl text-white/90 mb-2">
              AI Marketing Assistant for Local Businesses
            </p>
            <p className="text-white/70 max-w-2xl mx-auto">
              Generate compelling social media posts and marketing content for your Indian business in seconds
            </p>
          </div>
        </div>
      </header>

      {/* Features Strip */}
      <div className="bg-muted/30 border-b border-border/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span>AI-Powered Content</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              <span>English & Tamil Support</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Instant Hashtags</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Input Form */}
          <div className="space-y-6">
            <BusinessForm onGenerate={handleGenerate} isLoading={isLoading} />
            
            {/* Info Card */}
            <div className="bg-accent/5 border border-accent/20 rounded-lg p-6">
              <h3 className="font-semibold text-accent mb-2">🚀 Quick Start Tips</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Select your business type and marketing goal</li>
                <li>• Choose English or Tamil for your content</li>
                <li>• Get instant copy-ready marketing posts</li>
                <li>• Use the generated hashtags to boost reach</li>
              </ul>
            </div>
          </div>

          {/* Output */}
          <div className="space-y-6">
            {generatedContent ? (
              <OutputCard 
                content={generatedContent.content}
                hashtags={generatedContent.hashtags}
                language={language}
              />
            ) : (
              <div className="bg-gradient-card border-0 shadow-card rounded-lg p-12 text-center">
                <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  Ready to Create?
                </h3>
                <p className="text-muted-foreground">
                  Fill out the form and click generate to see your AI-powered marketing content appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/20 bg-muted/20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p>Built for Indian local businesses • AI-powered marketing made simple</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
