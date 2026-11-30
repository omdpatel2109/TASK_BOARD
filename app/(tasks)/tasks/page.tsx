// import TaskBoard from "@/features/tasks/components/TaskBoard";
// import Header from "@/components/Header";
// import SideBar from "@/components/SideBar";

// export default function TaskPage() {
//     return (
//         <div className="flex h-screen w-full bg-gray-100 dark:bg-slate-950">
//             <SideBar />

//             <div className="flex flex-1 flex-col overflow-hidden">
//                 <Header />
        
//                 <div className="min-w-0 flex-1 overflow-y-auto bg-gray-100 dark:bg-slate-950">
//                     <TaskBoard />
//                 </div>
//             </div>
//         </div>
//     );
// }

"use client";

import Header from "@/components/Header";
import SideBar from "@/components/SideBar";
import TaskBoard from "@/features/tasks/components/TaskBoard";

import { useWorkflows } from "@/features/workflows/hooks/useWorkflows";
import type { Workflow } from "@/features/workflows/types/workflowType";

export default function TaskPage() {
    const {
        activeWorkflow,
        isLoading,
        error,
        editWorkflow,
    } = useWorkflows();

    const handleWorkflowChange = async (
        updatedWorkflow: Workflow
    ): Promise<Workflow> => {
        return await editWorkflow(updatedWorkflow.id, {
            statuses: updatedWorkflow.statuses,
        });
    };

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
                                    Loading workflows...
                                </p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="p-6 text-red-500">
                            {error}
                        </div>
                    ) : activeWorkflow ? (
                        <TaskBoard
                            key={activeWorkflow.id}
                            workflow={activeWorkflow}
                            onWorkflowChange={handleWorkflowChange}
                        />
                    ) : (
                        <div className="p-6">
                            <p>No workflow selected. Please create a workflow first.</p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
