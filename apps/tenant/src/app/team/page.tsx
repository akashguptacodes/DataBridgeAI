import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export default function TeamPage() {
  return (
    <PageContainer>
      <PageHeader 
        title="Team" 
        description="Manage your team members and roles." 
        actions={<Skeleton className="h-10 w-32 rounded-md" />}
      />
      
      <Card className="p-0 overflow-hidden">
         <div className="p-4 border-b">
            <Skeleton className="h-10 w-full max-w-sm rounded-md" />
         </div>
         
         <div className="divide-y">
            {[1, 2, 3, 4, 5].map((i) => (
               <div key={i} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                     <Skeleton className="h-10 w-10 rounded-full" />
                     <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <Skeleton className="h-9 w-24 rounded-md" />
                     <Skeleton className="h-9 w-9 rounded-md hidden md:block" />
                  </div>
               </div>
            ))}
         </div>
      </Card>
    </PageContainer>
  );
}
