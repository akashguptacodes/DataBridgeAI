import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  return (
    <PageContainer>
      <PageHeader 
        title="Settings" 
        description="Manage your account settings and preferences." 
      />
      
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col space-y-1">
            {["Profile", "Account", "Appearance", "Notifications", "Display"].map((item) => (
              <Skeleton key={item} className="h-9 w-full rounded-md" />
            ))}
          </nav>
        </aside>
        
        <div className="flex-1 space-y-6">
          <div>
            <h3 className="text-lg font-medium">Profile</h3>
            <p className="text-sm text-muted-foreground">
              This is how others will see you on the site.
            </p>
          </div>
          <Separator />
          
          <div className="space-y-4">
            <div className="space-y-2">
               <Skeleton className="h-4 w-24" />
               <Skeleton className="h-10 w-full md:w-[400px]" />
               <Skeleton className="h-3 w-64" />
            </div>
            
            <div className="space-y-2">
               <Skeleton className="h-4 w-24" />
               <Skeleton className="h-32 w-full md:w-[400px]" />
            </div>
            
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
