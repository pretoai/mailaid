"use client"

import React, { useState, useEffect } from "react"
import { Search, Mic, Clock, Users, FileText, Save, RefreshCw, BarChart } from "lucide-react"
import { Button, ButtonProps } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"

interface CustomButtonProps extends ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const CustomButton: React.FC<CustomButtonProps> = ({ children, ...props }) => {
  return <Button {...props}>{children}</Button>
}

interface SearchResultsProps {
  query?: string;
}

export default function SearchResults({ query = "" }: SearchResultsProps) {
  const [searchQuery, setSearchQuery] = useState(query)

  // Update searchQuery when prop changes
  useEffect(() => {
    setSearchQuery(query);
  }, [query]);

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

      {/* Results Count */}
      <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 text-sm text-gray-500">
        Results: 37 emails & 12 attachments
      </div>

      {/* Smart Summary */}
      <Card className="mx-4 mt-3 border-l-4 border-l-primary">
        <CardContent className="p-3">
          <h3 className="text-sm font-medium mb-1">Smart Summary</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            The budget approval process requires sign-off from Finance (Sarah) and then final approval from Tom. Most
            recent template was shared on March 3rd.
          </p>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex items-center gap-2 px-4 py-3 text-sm">
        <span className="text-gray-500">Filters:</span>
        <CustomButton variant="outline" size="sm" className="h-7 text-xs flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>Timeline</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="h-7 text-xs flex items-center gap-1">
          <Users className="h-3 w-3" />
          <span>People</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="h-7 text-xs flex items-center gap-1">
          <FileText className="h-3 w-3" />
          <span>Type</span>
        </CustomButton>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-auto px-4 pb-4">
        <div className="space-y-3">
          {/* Email Result 1 */}
          <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded">
                📧 Email Thread
              </span>
              <span className="text-xs text-gray-500">(Mar 15)</span>
              <span className="text-xs text-gray-500">- Sarah, Tom, You</span>
            </div>
            <h4 className="text-sm font-medium mb-1">"Updated Budget Approval Process for Q2"</h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
              <li>Contains current approval template</li>
              <li>Referenced in 8 other conversations</li>
            </ul>
          </div>

          {/* Email Result 2 */}
          <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded">
                📧 Email
              </span>
              <span className="text-xs text-gray-500">(Feb 28)</span>
              <span className="text-xs text-gray-500">- Finance Team</span>
            </div>
            <h4 className="text-sm font-medium mb-1">"Changes to Budget Approval Workflow"</h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
              <li>Mentioned new approval requirements</li>
              <li>Started discussion about process update</li>
            </ul>
          </div>

          {/* Attachment Result */}
          <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-1.5 py-0.5 rounded">
                📄 Attachment
              </span>
              <span className="text-xs text-gray-500">(Mar 3)</span>
              <span className="text-xs text-gray-500">- Spreadsheet</span>
            </div>
            <h4 className="text-sm font-medium mb-1">"Budget_Approval_Template_v2.xlsx"</h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
              <li>Most referenced template in discussions</li>
              <li>Used in 5 recent submissions</li>
            </ul>
          </div>

          {/* Email Result 3 */}
          <div className="border rounded-md p-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded">
                📧 Email Thread
              </span>
              <span className="text-xs text-gray-500">(Jan 10-15)</span>
              <span className="text-xs text-gray-500">- Exec Team</span>
            </div>
            <h4 className="text-sm font-medium mb-1">"2025 Budget Process Review"</h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
              <li>Original process definition</li>
              <li>Contains earlier version of template</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900">
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Save className="h-3 w-3" />
          <span>Save Search</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <RefreshCw className="h-3 w-3" />
          <span>Refine</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <BarChart className="h-3 w-3" />
          <span>Visualize</span>
        </CustomButton>
      </div>
    </div>
  )
}

