import { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import AIChat from "@/components/chat/AIChat";
import { Search, MessageCircle, FileQuestion, ChevronDown, ChevronRight, HelpCircle, Phone, Mail, ExternalLink } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// FAQ data
const faqs = [
  {
    category: "Service Requests",
    questions: [
      {
        id: "req-1",
        question: "How do I request a mechanic service?",
        answer: "You can request a mechanic service by clicking on the 'New Request' button on your dashboard or the services page. Fill in the required details like your vehicle information, the issue you're facing, and your location. Once submitted, our system will find the nearest available mechanic for you."
      },
      {
        id: "req-2",
        question: "What information do I need to provide when requesting service?",
        answer: "When requesting a service, you'll need to provide your vehicle details (make, model, registration number), a description of the issue you're experiencing, your current location, and preferred time for service. Adding more details about the problem helps the mechanic come prepared with the right tools and parts."
      },
      {
        id: "req-3",
        question: "How long does it take for a mechanic to arrive?",
        answer: "The arrival time depends on your location and mechanic availability. Typically, mechanics arrive within 30-60 minutes in urban areas. For emergency services, we prioritize your request for faster response. You can track the mechanic's location and ETA in real-time through the app once a mechanic accepts your request."
      },
      {
        id: "req-4",
        question: "Can I schedule a service for a later time?",
        answer: "Yes, you can schedule a service for a later time. When making a service request, select your preferred date and time slot. Our system will find an available mechanic for that time. You'll receive a confirmation once a mechanic is assigned to your scheduled service."
      }
    ]
  },
  {
    category: "Payments & Billing",
    questions: [
      {
        id: "pay-1",
        question: "How does the payment system work?",
        answer: "NiMuLo uses an escrow payment model for your security. When a service is accepted, a hold is placed on your payment method. After the service is completed to your satisfaction, the payment is released to the mechanic. This ensures quality service delivery before payment is finalized."
      },
      {
        id: "pay-2",
        question: "What payment methods are accepted?",
        answer: "We accept credit cards, debit cards, UPI, and net banking for all services and FASTag recharges. You can manage your payment methods in your profile settings. All transactions are securely processed and your payment information is encrypted."
      },
      {
        id: "pay-3",
        question: "How do I get an invoice for my service?",
        answer: "Invoices are automatically generated after service completion and payment processing. You can view and download invoices from the 'Service History' section under the completed services. Invoices include a detailed breakdown of services performed, parts replaced, and applicable taxes."
      }
    ]
  },
  {
    category: "FASTag",
    questions: [
      {
        id: "ft-1",
        question: "How do I recharge my FASTag?",
        answer: "To recharge your FASTag, navigate to the 'FASTag & Payments' section, select the vehicle for which you want to recharge, enter the amount, and choose your payment method. The recharge is processed immediately, and your FASTag balance is updated in real-time."
      },
      {
        id: "ft-2",
        question: "What is the minimum and maximum recharge amount?",
        answer: "The minimum FASTag recharge amount is ₹100, and the maximum is ₹10,000 per transaction. For larger amounts, you can make multiple transactions. We recommend maintaining a sufficient balance to avoid penalties at toll plazas."
      }
    ]
  },
  {
    category: "Vehicle Management",
    questions: [
      {
        id: "vm-1",
        question: "How do I add a new vehicle to my account?",
        answer: "To add a new vehicle, go to the 'My Vehicles' section and click on 'Add New Vehicle'. Fill in your vehicle details including make, model, year, registration number, and color. You can also add a photo of your vehicle. Once saved, your vehicle will be available for service requests."
      },
      {
        id: "vm-2",
        question: "Can I update my vehicle information?",
        answer: "Yes, you can update most of your vehicle information anytime. Go to 'My Vehicles', select the vehicle you want to modify, and click the edit button. Note that the registration number cannot be changed once added as it's used as a unique identifier in our system."
      }
    ]
  },
  {
    category: "Account & Profile",
    questions: [
      {
        id: "acc-1",
        question: "How do I update my profile information?",
        answer: "You can update your profile information in the 'Profile' section of your account. Here you can change your name, contact information, address, and profile picture. Keeping your information up-to-date helps us provide better service and ensures we can contact you when needed."
      },
      {
        id: "acc-2",
        question: "What is the Premium Membership?",
        answer: "Premium Membership offers enhanced benefits including priority service with faster response times, free towing up to 25km per month, 10% discount on all service charges, and access to our premium mechanic network. You can subscribe to Premium from your profile under the 'Subscription' tab."
      }
    ]
  }
];

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFaqs, setFilteredFaqs] = useState(faqs);
  const [showAIChat, setShowAIChat] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Filter FAQs based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredFaqs(faqs);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = faqs.map(category => {
      const matchedQuestions = category.questions.filter(
        q => q.question.toLowerCase().includes(query) || q.answer.toLowerCase().includes(query)
      );
      
      if (matchedQuestions.length > 0) {
        return {
          ...category,
          questions: matchedQuestions
        };
      }
      return null;
    }).filter(Boolean) as typeof faqs;
    
    setFilteredFaqs(filtered);
  }, [searchQuery]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow flex">
        {/* Sidebar for Larger Screens */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-grow p-4 sm:p-6 lg:px-8 pb-20 lg:pb-6">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <Header title="Help Center" />
              <p className="text-neutral-500 mt-1">Find answers to your questions or chat with our AI assistant</p>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-neutral-400" />
              </div>
              <Input
                ref={searchRef}
                className="pl-10 py-6 text-base rounded-xl"
                placeholder="Search for help topics, FAQs, or specific questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setSearchQuery("")}
                >
                  <span className="text-neutral-400 hover:text-neutral-600">
                    Clear
                  </span>
                </button>
              )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <MessageCircle className="h-5 w-5 mr-2 text-primary" />
                    AI Assistant
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-neutral-600 text-sm">
                    Get instant answers to your questions from our AI assistant.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setShowAIChat(true)}
                  >
                    Chat Now
                  </Button>
                </CardFooter>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <Phone className="h-5 w-5 mr-2 text-primary" />
                    Contact Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-neutral-600 text-sm">
                    Speak with our customer support team for personalized help.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open('tel:+919876543210')}
                  >
                    Call Support
                  </Button>
                </CardFooter>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <Mail className="h-5 w-5 mr-2 text-primary" />
                    Email Us
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-neutral-600 text-sm">
                    Send us an email with your question or issue.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.location.href = 'mailto:support@nimulo.com'}
                  >
                    Send Email
                  </Button>
                </CardFooter>
              </Card>
            </div>

            {/* Help Content Tabs */}
            <Tabs defaultValue="faqs" className="mb-6">
              <TabsList className="w-full grid grid-cols-2 mb-6">
                <TabsTrigger value="faqs" className="text-base py-3">
                  <FileQuestion className="h-5 w-5 mr-2" />
                  Frequently Asked Questions
                </TabsTrigger>
                <TabsTrigger value="guides" className="text-base py-3">
                  <HelpCircle className="h-5 w-5 mr-2" />
                  Help Guides
                </TabsTrigger>
              </TabsList>

              {/* FAQs Tab */}
              <TabsContent value="faqs">
                {searchQuery && filteredFaqs.length === 0 ? (
                  <div className="text-center py-10">
                    <FileQuestion className="h-12 w-12 mx-auto text-neutral-300 mb-3" />
                    <h3 className="text-lg font-semibold mb-2">No results found</h3>
                    <p className="text-neutral-600 mb-6 max-w-md mx-auto">
                      We couldn't find any FAQs matching "{searchQuery}". 
                      Try different keywords or ask our AI assistant for help.
                    </p>
                    <Button 
                      onClick={() => {
                        setShowAIChat(true);
                        searchRef.current?.focus();
                      }}
                    >
                      Ask AI Assistant
                    </Button>
                  </div>
                ) : (
                  filteredFaqs.map((category, index) => (
                    <div key={category.category} className={index > 0 ? "mt-8" : ""}>
                      <h3 className="text-lg font-semibold mb-4">{category.category}</h3>
                      <Accordion type="single" collapsible className="space-y-3">
                        {category.questions.map(faq => (
                          <AccordionItem 
                            key={faq.id} 
                            value={faq.id}
                            className="border rounded-lg px-4 shadow-sm"
                          >
                            <AccordionTrigger className="text-left hover:no-underline">
                              <div className="font-medium text-base py-1">{faq.question}</div>
                            </AccordionTrigger>
                            <AccordionContent className="text-neutral-600 pb-4 pt-1">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  ))
                )}
              </TabsContent>

              {/* Guides Tab */}
              <TabsContent value="guides">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Getting Started Guide</CardTitle>
                      <CardDescription>
                        Learn how to set up your account and request your first service
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Creating your account</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Adding your vehicles</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Making your first service request</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Understanding service statuses</span>
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        Read Guide
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>FASTag Setup & Usage</CardTitle>
                      <CardDescription>
                        Everything you need to know about FASTag
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>How FASTag works</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Recharging your FASTag</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Managing multiple vehicles</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Troubleshooting common issues</span>
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        Read Guide
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Emergency Services</CardTitle>
                      <CardDescription>
                        Learn about our emergency services and when to use them
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>What qualifies as an emergency</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Requesting emergency service</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Emergency towing services</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Emergency service pricing</span>
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        Read Guide
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Payment & Billing Guide</CardTitle>
                      <CardDescription>
                        Understanding our payment system and billing process
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>The escrow payment model</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Adding payment methods</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Understanding your invoice</span>
                        </li>
                        <li className="flex items-center">
                          <ChevronRight className="h-4 w-4 text-primary mr-2" />
                          <span>Subscription billing</span>
                        </li>
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        Read Guide
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>

            {/* Contact Section */}
            <div className="mt-12 bg-neutral-50 rounded-xl p-6 border">
              <h2 className="text-xl font-semibold mb-4 text-center">Still need help?</h2>
              <p className="text-neutral-600 text-center mb-6 max-w-2xl mx-auto">
                Our support team is available 24/7 to assist you with any questions or issues you may have.
                Reach out to us through any of the channels below.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-primary/10 p-3 rounded-full mb-3">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Call Us</h3>
                  <p className="text-sm text-neutral-600 mb-3">24/7 Customer Support</p>
                  <a href="tel:+919876543210" className="text-primary font-medium">
                    +91 9876 543 210
                  </a>
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="bg-primary/10 p-3 rounded-full mb-3">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Email Us</h3>
                  <p className="text-sm text-neutral-600 mb-3">We'll respond within 24 hours</p>
                  <a href="mailto:support@nimulo.com" className="text-primary font-medium">
                    support@nimulo.com
                  </a>
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="bg-primary/10 p-3 rounded-full mb-3">
                    <MessageCircle className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">Live Chat</h3>
                  <p className="text-sm text-neutral-600 mb-3">Chat with our AI assistant</p>
                  <button 
                    onClick={() => setShowAIChat(true)}
                    className="text-primary font-medium"
                  >
                    Start Chat
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* AI Chat */}
      {showAIChat && <AIChat isOpen={showAIChat} onClose={() => setShowAIChat(false)} />}
    </div>
  );
}
