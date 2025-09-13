import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Zap } from "lucide-react";

interface FormData {
  businessType: string;
  marketingGoal: string;
  language: string;
}

interface BusinessFormProps {
  onGenerate: (data: FormData) => void;
  isLoading: boolean;
}

const businessTypes = [
  "Tea Shop", "Clothing Boutique", "Beauty Salon", "Electronics Store", 
  "Restaurant", "Grocery Store", "Mobile Repair Shop", "Jewelry Store",
  "Bakery", "Pharmacy", "Flower Shop", "Hardware Store"
];

const marketingGoals = [
  "Festival Offer", "Product Launch", "Daily Promotion", "Discount Announcement",
  "Grand Opening", "Anniversary Sale", "New Collection", "Seasonal Sale",
  "Customer Appreciation", "Weekend Special"
];

export default function BusinessForm({ onGenerate, isLoading }: BusinessFormProps) {
  const [formData, setFormData] = useState<FormData>({
    businessType: "",
    marketingGoal: "",
    language: "english"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.businessType && formData.marketingGoal) {
      onGenerate(formData);
    }
  };

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="bg-gradient-card border-0 shadow-card">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-2 text-2xl font-bold bg-gradient-hero bg-clip-text text-transparent">
          <Sparkles className="h-6 w-6 text-primary" />
          Create Marketing Content
        </CardTitle>
        <p className="text-muted-foreground">
          Generate AI-powered marketing copy for your local business
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="businessType" className="text-sm font-medium">
              Business Type
            </Label>
            <Select value={formData.businessType} onValueChange={(value) => updateFormData("businessType", value)}>
              <SelectTrigger className="border-2 focus:ring-2 focus:ring-primary/20">
                <SelectValue placeholder="Select your business type" />
              </SelectTrigger>
              <SelectContent>
                {businessTypes.map((type) => (
                  <SelectItem key={type} value={type.toLowerCase()}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="marketingGoal" className="text-sm font-medium">
              Marketing Goal
            </Label>
            <Select value={formData.marketingGoal} onValueChange={(value) => updateFormData("marketingGoal", value)}>
              <SelectTrigger className="border-2 focus:ring-2 focus:ring-primary/20">
                <SelectValue placeholder="What are you promoting?" />
              </SelectTrigger>
              <SelectContent>
                {marketingGoals.map((goal) => (
                  <SelectItem key={goal} value={goal.toLowerCase()}>
                    {goal}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="language" className="text-sm font-medium">
              Language
            </Label>
            <Select value={formData.language} onValueChange={(value) => updateFormData("language", value)}>
              <SelectTrigger className="border-2 focus:ring-2 focus:ring-primary/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="tamil">Tamil (தமிழ்)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-gradient-hero hover:shadow-glow transition-all duration-300 text-white font-semibold py-6 text-lg"
            disabled={isLoading || !formData.businessType || !formData.marketingGoal}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Generate Marketing Content
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}