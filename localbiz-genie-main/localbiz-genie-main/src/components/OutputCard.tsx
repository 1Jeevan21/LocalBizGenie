import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Hash, MessageSquare, CheckCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface OutputCardProps {
  content: string;
  hashtags: string[];
  language: string;
}

export default function OutputCard({ content, hashtags, language }: OutputCardProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    const fullText = `${content}\n\n${hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      toast.success("Content copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy content");
    }
  };

  return (
    <Card className="bg-gradient-card border-0 shadow-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-secondary">
          <MessageSquare className="h-5 w-5" />
          Generated Marketing Content
          <Badge variant="secondary" className="ml-auto">
            {language === 'tamil' ? 'தமிழ்' : 'English'}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50 border-l-4 border-l-primary">
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">
              {content}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-muted-foreground">
                Suggested Hashtags
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((hashtag, index) => (
                <Badge 
                  key={index} 
                  variant="outline" 
                  className="bg-accent/10 text-accent border-accent/30 hover:bg-accent/20 transition-colors"
                >
                  {hashtag}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <Button 
          onClick={copyToClipboard}
          className="w-full bg-gradient-accent hover:shadow-button transition-all duration-300 text-white font-medium"
          disabled={copied}
        >
          {copied ? (
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Copied!
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Copy className="h-4 w-4" />
              Copy Content & Hashtags
            </div>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}