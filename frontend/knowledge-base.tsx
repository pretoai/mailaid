"use client"

import React from "react"
import { useState } from "react"
import { Search, Plus, RefreshCw, Settings, FolderOpen, FileText, BarChart3, Users } from "lucide-react"
import { Button, ButtonProps } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Extend ButtonProps to include variant and size
interface CustomButtonProps extends ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

// Update Button component to use CustomButtonProps
const CustomButton: React.FC<CustomButtonProps> = ({ children, ...props }) => {
  return <Button {...props}>{children}</Button>
}

export default function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="w-[400px] h-[600px] flex flex-col bg-white dark:bg-gray-950 shadow-lg rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold">Knowledge Base: Projects & Processes</h2>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Filter knowledge items..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <Tabs defaultValue="processes" className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-4 px-4 py-2 bg-gray-50 dark:bg-gray-900">
          <TabsTrigger value="projects" className="flex items-center gap-1 text-xs">
            <FolderOpen className="h-3 w-3" />
            <span>Projects</span>
          </TabsTrigger>
          <TabsTrigger value="processes" className="flex items-center gap-1 text-xs">
            <FileText className="h-3 w-3" />
            <span>Processes</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-1 text-xs">
            <BarChart3 className="h-3 w-3" />
            <span>Reports</span>
          </TabsTrigger>
          <TabsTrigger value="people" className="flex items-center gap-1 text-xs">
            <Users className="h-3 w-3" />
            <span>People</span>
          </TabsTrigger>
        </TabsList>

        {/* Processes Tab Content */}
        <TabsContent value="processes" className="flex-1 overflow-auto p-4">
          <div className="space-y-4">
            {/* Budget Approval Process */}
            <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-medium flex items-center gap-1">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <span>Budget Approval Process</span>
                </h4>
                <span className="text-xs text-gray-500">2 days ago</span>
              </div>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
                <li>Current template: Budget_Template_v2</li>
                <li>Approvers: Sarah (Finance), Tom (Exec)</li>
                <li>Timeline: 3-5 business days typical</li>
                <li>Submission deadline: 15th each month</li>
              </ul>
              <CustomButton variant="ghost" size="sm" className="text-xs mt-2">
                [Expand]
              </CustomButton>
            </div>
          </div>
        </TabsContent>

        {/* Projects Tab Content */}
        <TabsContent value="projects" className="flex-1 overflow-auto p-4">
          <div className="space-y-4">
            {/* Website Redesign Project */}
            <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-medium flex items-center gap-1">
                  <FolderOpen className="h-4 w-4 text-amber-500" />
                  <span>Website Redesign Project</span>
                </h4>
                <span className="text-xs text-gray-500">Yesterday</span>
              </div>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
                <li>Status: In progress (Phase 2)</li>
                <li>Key contact: David (Design Lead)</li>
                <li>Next milestone: Layout approval (3/20)</li>
                <li>Your action items: Review copy by 3/18</li>
              </ul>
              <CustomButton variant="ghost" size="sm" className="text-xs mt-2">
                [Expand]
              </CustomButton>
            </div>
          </div>
        </TabsContent>

        {/* Reports Tab Content */}
        <TabsContent value="reports" className="flex-1 overflow-auto p-4">
          <div className="space-y-4">
            {/* Q1 Performance Report */}
            <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-medium flex items-center gap-1">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span>Q1 Performance Report</span>
                </h4>
                <span className="text-xs text-gray-500">1 week ago</span>
              </div>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
                <li>Status: Draft in review</li>
                <li>Owner: Jennifer (Marketing)</li>
                <li>Deadline: March 31</li>
                <li>Your input needed on: Sales figures</li>
              </ul>
              <CustomButton variant="ghost" size="sm" className="text-xs mt-2">
                [Expand]
              </CustomButton>
            </div>
          </div>
        </TabsContent>

        {/* People Tab Content */}
        <TabsContent value="people" className="flex-1 overflow-auto p-4">
          <div className="h-full flex items-center justify-center text-gray-500">
            <p>People knowledge items will appear here</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900">
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Plus className="h-3 w-3" />
          <span>New Entry</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <RefreshCw className="h-3 w-3" />
          <span>Refresh</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Settings className="h-3 w-3" />
          <span>Configure</span>
        </CustomButton>
      </div>
    </div>
  )
}

