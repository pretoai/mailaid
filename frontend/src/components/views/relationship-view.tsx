"use client"

import React from "react"
import { Save, Printer, Search } from "lucide-react"
import { Button, ButtonProps } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"

interface CustomButtonProps extends ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const CustomButton: React.FC<CustomButtonProps> = ({ children, ...props }) => {
  return <Button {...props}>{children}</Button>
}

export default function RelationshipView() {
  return (
    <div className="w-[400px] h-[600px] flex flex-col bg-white dark:bg-gray-950 shadow-lg rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold">Relationship Map: Budget Approval Process</h2>
      </div>

      {/* Visualization Area */}
      <div className="flex-1 overflow-auto p-4">
        <div className="h-[300px] relative">
          {/* Finance Team Node */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1.5 rounded-md border border-blue-200 dark:border-blue-800 text-sm font-medium">
            Finance Team
          </div>

          {/* Arrow Down */}
          <div className="absolute top-[40px] left-1/2 transform -translate-x-1/2 h-[30px] w-[2px] bg-gray-300 dark:bg-gray-700"></div>
          <div className="absolute top-[70px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-gray-300 dark:border-t-gray-700"></div>

          {/* Sarah Node */}
          <div className="absolute top-[80px] left-[30%] transform -translate-x-1/2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1.5 rounded-md border border-green-200 dark:border-green-800 text-sm font-medium">
            Sarah (Approver)
          </div>

          {/* Arrow to Tom */}
          <div className="absolute top-[95px] left-[45%] w-[80px] h-[2px] bg-gray-300 dark:bg-gray-700"></div>
          <div className="absolute top-[95px] left-[65%] w-0 h-0 border-l-[5px] border-l-gray-300 dark:border-l-gray-700 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent"></div>

          {/* Tom Node */}
          <div className="absolute top-[80px] left-[70%] transform -translate-x-1/2 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1.5 rounded-md border border-purple-200 dark:border-purple-800 text-sm font-medium">
            Tom (Final)
          </div>

          {/* Arrows to Sarah */}
          <div className="absolute top-[140px] left-[20%] h-[40px] w-[2px] bg-gray-300 dark:bg-gray-700"></div>
          <div className="absolute top-[140px] left-[20%] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[5px] border-b-gray-300 dark:border-b-gray-700"></div>

          <div className="absolute top-[140px] left-[40%] h-[40px] w-[2px] bg-gray-300 dark:bg-gray-700"></div>
          <div className="absolute top-[140px] left-[40%] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[5px] border-b-gray-300 dark:border-b-gray-700"></div>

          {/* You Node */}
          <div className="absolute top-[180px] left-[20%] transform -translate-x-1/2 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-3 py-1.5 rounded-md border border-amber-200 dark:border-amber-800 text-sm font-medium">
            You (Submitter)
          </div>

          {/* Alex Node */}
          <div className="absolute top-[180px] left-[40%] transform -translate-x-1/2 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-3 py-1.5 rounded-md border border-amber-200 dark:border-amber-800 text-sm font-medium">
            Alex (Submitter)
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Legend:</h3>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Key Approver</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span>Submitter</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>Final Sign</span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-6">
          <h3 className="text-sm font-medium mb-2">Timeline: Jan 2025 - Present</h3>
          <Slider defaultValue={[75]} max={100} step={1} className="mb-4" />
        </div>

        {/* Email Volume */}
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Email Volume:</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>Sarah: 15 emails</div>
            <div>Tom: 8 emails</div>
            <div>Finance Team: 5 emails</div>
            <div>Alex: 7 emails</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900">
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Save className="h-3 w-3" />
          <span>Save View</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Printer className="h-3 w-3" />
          <span>Export</span>
        </CustomButton>
        <CustomButton variant="outline" size="sm" className="text-xs flex items-center gap-1">
          <Search className="h-3 w-3" />
          <span>Focus Person</span>
        </CustomButton>
      </div>
    </div>
  )
}

