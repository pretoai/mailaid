"use client"

import React from "react"
import { useState } from "react"
import { Search, Mic, Settings, HelpCircle, ExternalLink, Clock, Lightbulb, FileText, Users } from "lucide-react"
import { Button, ButtonProps } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CustomButtonProps extends ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const CustomButton: React.FC<CustomButtonProps> = ({ children, ...props }) => {
  return <Button {...props}>{children}</Button>
}

export default function GmailCognitiveAssistant() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="w-[400px] h-[600px] flex flex-col bg-white dark:bg-gray-950 shadow-lg rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800">
      {/* Header with Search */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Search your emails naturally..."
            className="pl-10 pr-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <CustomButton variant="ghost" size="icon" className="absolute right-1 top-1/2 transform -translate-y-1/2">
            <Mic className="h-4 w-4 text-gray-400" />
          </CustomButton>
        </div>
      </div>

      {/* Tab Navigation */}
      <Tabs defaultValue="discover" className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-4 px-4 py-2 bg-gray-50 dark:bg-gray-900">
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="search">Search</TabsTrigger>
          <TabsTrigger value="visualize">Visualize</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
        </TabsList>

        {/* Discover Tab Content */}
        <TabsContent value="discover" className="flex-1 overflow-auto p-4">
          <div className="space-y-6">
            {/* Recent Searches */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Recent Searches</h3>
              <ul className="space-y-2">
                {["Budget approval process", "Meeting notes from last week", "Contract with Acme Inc"].map(
                  (search, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-md cursor-pointer"
                    >
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>{search}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Smart Suggestions */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Smart Suggestions</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { title: "Follow-up with David", icon: <Users className="h-4 w-4" /> },
                  { title: "Project Timeline", icon: <Clock className="h-4 w-4" /> },
                  { title: "Weekly Report", icon: <FileText className="h-4 w-4" /> },
                ].map((suggestion, index) => (
                  <Card
                    key={index}
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <CardContent className="p-3 flex flex-col items-center text-center">
                      {suggestion.icon}
                      <span className="text-xs mt-1">{suggestion.title}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Knowledge Snapshot */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Knowledge Snapshot</h3>
              <ul className="space-y-2">
                {[
                  "3 pending decisions requiring your input",
                  "5 unanswered questions from your team",
                  "Project X deadline changed to June 10",
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm p-2 rounded-md">
                    <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Communication Pulse */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Communication Pulse</h3>
              <Card className="bg-gray-50 dark:bg-gray-900 border-dashed">
                <CardContent className="p-4 h-24 flex items-center justify-center">
                  <div className="flex items-center space-x-2">
                    {[...Array(7)].map((_, i) => (
                      <div
                        key={i}
                        className="w-2 bg-primary rounded-full"
                        style={{
                          height: `${Math.max(15, Math.min(40, Math.random() * 40))}px`,
                          opacity: 0.5 + i * 0.07,
                        }}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Search Tab Content (Placeholder) */}
        <TabsContent value="search" className="flex-1 overflow-auto p-4">
          <div className="h-full flex items-center justify-center text-gray-500">
            <p>Enter a search query to see results</p>
          </div>
        </TabsContent>

        {/* Visualize Tab Content (Placeholder) */}
        <TabsContent value="visualize" className="flex-1 overflow-auto p-4">
          <div className="h-full flex items-center justify-center text-gray-500">
            <p>Relationship and topic visualizations will appear here</p>
          </div>
        </TabsContent>

        {/* Knowledge Tab Content (Placeholder) */}
        <TabsContent value="knowledge" className="flex-1 overflow-auto p-4">
          <div className="h-full flex items-center justify-center text-gray-500">
            <p>Knowledge base entries will appear here</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center space-x-2">
          <CustomButton variant="ghost" size="icon" title="Settings">
            <Settings className="h-4 w-4 text-gray-500" />
          </CustomButton>
          <CustomButton variant="ghost" size="icon" title="Tips">
            <HelpCircle className="h-4 w-4 text-gray-500" />
          </CustomButton>
        </div>
        <CustomButton variant="ghost" size="sm" className="text-xs flex items-center gap-1" title="Expand View">
          <span>Expand View</span>
          <ExternalLink className="h-3 w-3" />
        </CustomButton>
      </div>
    </div>
  )
}

