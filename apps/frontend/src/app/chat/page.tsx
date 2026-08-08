import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChatPage() {
  return (
    <PageContainer className="h-[calc(100vh-3.5rem)] flex flex-col">
      <PageHeader 
        title="AI Chat" 
        description="Ask questions about your data." 
        className="mb-4"
      />
      
      <Card className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
        <div className="flex-1 overflow-y-auto space-y-4">
           {/* Mock messages */}
           <div className="flex justify-end">
              <Skeleton className="h-12 w-64 rounded-2xl rounded-tr-sm bg-primary/20" />
           </div>
           <div className="flex justify-start">
              <div className="flex gap-2 w-full max-w-2xl">
                 <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                 <div className="space-y-2 w-full">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[90%]" />
                    <Skeleton className="h-4 w-[80%]" />
                 </div>
              </div>
           </div>
        </div>
        
        {/* Input area skeleton */}
        <div className="mt-auto">
          <Skeleton className="h-14 w-full rounded-md" />
        </div>
      </Card>
    </PageContainer>
  );
}
