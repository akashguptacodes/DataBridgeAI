import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";

export default function BillingPage() {
  return (
    <PageContainer>
      <PageHeader 
        title="Billing" 
        description="Manage your subscription and payment methods." 
      />
      
      <div className="grid gap-6 md:grid-cols-2">
         <Card>
            <CardHeader>
               <CardTitle>Current Plan</CardTitle>
               <CardDescription>You are currently on the Pro plan.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="text-3xl font-bold mb-4">$49<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
               <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
               </div>
            </CardContent>
            <CardFooter>
               <Skeleton className="h-10 w-full" />
            </CardFooter>
         </Card>
         
         <Card>
            <CardHeader>
               <CardTitle>Payment Method</CardTitle>
               <CardDescription>Manage how you pay for your subscription.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center gap-4 p-4 border rounded-md">
                  <Skeleton className="h-8 w-12 rounded-sm" />
                  <div className="space-y-1">
                     <Skeleton className="h-4 w-32" />
                     <Skeleton className="h-3 w-24" />
                  </div>
               </div>
            </CardContent>
            <CardFooter>
               <Skeleton className="h-10 w-full" />
            </CardFooter>
         </Card>
      </div>
    </PageContainer>
  );
}
