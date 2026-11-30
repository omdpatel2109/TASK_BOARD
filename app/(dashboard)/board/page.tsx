// import Header from "@/components/Header";
// import SideBar from "@/components/SideBar";
// import Dashboard from "@/features/dashboard/components/Dashboard";

// export default function DashboardPage() {
//     return (
//         <div className="flex h-screen w-full bg-gray-100 dark:bg-slate-950">
//             <SideBar />

//             <div className="flex flex-1 flex-col overflow-hidden">
//                 <Header />

//                 <div className="min-w-0 flex-1 overflow-y-auto bg-gray-100 dark:bg-slate-950">
//                     <Dashboard />
//                 </div>
//             </div>
//         </div>
//     );
// }

"use client";

import Header from "@/components/Header";
import SideBar from "@/components/SideBar";
import Dashboard from "@/features/dashboard/components/Dashboard";
import { useWorkflows } from "@/features/workflows/hooks/useWorkflows";

export default function DashboardPage() {
    const {
        activeWorkflow,
        isLoading,
        error,
    } = useWorkflows();

    return (
        <div className="flex h-screen w-full bg-gray-100 dark:bg-slate-950">
            <SideBar />

            <div className="flex flex-1 flex-col overflow-hidden">
                <Header />

                <div className="min-w-0 flex-1 overflow-y-auto bg-gray-100 dark:bg-slate-950">

                    {isLoading ? (
                        <div className="flex min-h-full items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
                                <p className="text-sm font-medium text-secondary-text dark:text-secondary-dark-text">
                                    Loading dashboard...
                                </p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="p-6 text-red-500">
                            {error}
                        </div>
                    ) : activeWorkflow ? (
                        <Dashboard workflow={activeWorkflow} />
                    ) : (
                        <div className="p-6">
                            No workflow selected. Please create a workflow first.
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
