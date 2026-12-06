"use client";
import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable";
import { ChevronDown, ChevronUp } from "lucide-react";
import TaskCard from "./TaskCard";
import type {Task, TaskPriority} from "@/features/tasks/type/taskType";

interface PriorityGroupProps {
    columnId: string;
    priority: TaskPriority;
    label: string;
    dot: string;
    tasks: Task[];
    isCompleted: boolean;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
}

export default function PriorityGroup({columnId, priority, label, dot, tasks, isCompleted,
    onEdit, onDelete}: PriorityGroupProps) {
    const [isOpen, setIsOpen] = useState(priority === "high");
    //setNodeRef is used to connect a particular HTML element with the @dnd-kit 
    //isOver is for that draggable item is drag over drop element or not (pass true or false)
    const { setNodeRef, isOver } = useDroppable({
        id: `priority-${columnId}-${priority}`,
        data: {
            type: "priority-group",
            columnId,
            priority,
        },
    });

    const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);

    return (
        <section ref={setNodeRef}
            className={`rounded-lg border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${ isOver ? "ring-2 ring-blue-400 dark:ring-blue-500" : ""}`}>
            <button type="button" onClick={() => setIsOpen((current) => !current)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer">
                <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />

                    <span className="truncate text-sm font-semibold text-gray-700 dark:text-third-dark-text">
                        {label}
                    </span>

                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-slate-800 dark:text-third-dark-text">
                        {tasks.length}
                    </span>
                </div>

                {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-gray-500 cursor-pointer " />
                ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-gray-500 cursor-pointer" />
                )}
            </button>

            {isOpen && (
                <div className="px-1 pb-2">
                    <SortableContext items={sortedTasks.map((task) => String(task.id))}
                        strategy={verticalListSortingStrategy}>
                        <div className="flex min-h-3 flex-col gap-3">
                            {sortedTasks.map((task) => (
                                <TaskCard key={task.id} task={task}
                                    onEdit={onEdit} onDelete={onDelete}
                                    isCompleted={isCompleted}/>
                            ))}
                        </div>
                    </SortableContext>

                    {tasks.length === 0 && (
                        <p className="px-3 py-2 text-xs text-gray-400 dark:text-secondary-dark-text">
                            No tasks in this group
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}