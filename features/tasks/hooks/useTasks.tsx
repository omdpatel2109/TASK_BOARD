"use client";
import { useCallback, useEffect, useState } from "react";
import { type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { getTasks, deleteTask, updateTask } from "@/api/task";
import type { Task } from "@/features/tasks/type/taskType";
import { getApiErrorMessage } from "@/lib/api";

export function useTasks(workflowId: string) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [dragError, setDragError] = useState("");
    const [successMessages, setSuccessMessages] = useState("");

    const loadTasks = useCallback(async () => {
        if(!workflowId){
            setTasks([]);
            setIsLoading(false);
            return;
        }

        try{
            setIsLoading(true);
            setError("");
            const data = await getTasks(workflowId);
            setTasks(data);
        }catch(error){
            setError(getApiErrorMessage(error));
        }finally{
            setIsLoading(false);
        }
    }, [workflowId]);

    useEffect(() => {
        void loadTasks();
    }, [loadTasks]);

    //add a new task to the tasks state or update an existing task in the tasks state
    function saveTask(savedTask: Task) {
        if (savedTask.workflowId !== workflowId) return;
        setTasks((currentTasks) => {
            const exists = currentTasks.some((task) => task.id === savedTask.id);
            //task exist then update the task
            if(exists){
                return currentTasks.map((task) =>
                    task.id === savedTask.id ? savedTask : task
                );
            }
            return [...currentTasks, savedTask];
        });
        setError("");
    }

    async function removeTask(id: string): Promise<boolean> {
        try{
            setError("");
            await deleteTask(id);
            setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
            return true;
        }catch(error){
            setError(getApiErrorMessage(error));
            return false;
        }
    }

    async function handleDragEnd(event: DragEndEvent){
        //active - the task being dragged
        //over - the element where task dropped
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const taskId = String(active.id);
        const overId = String(over.id);
        const task = tasks.find((item) => String(item.id) === taskId); // dragged task
        if (!task) return;
        const targetTask = tasks.find((item) => String(item.id) === overId);  //drop element
        const dropData = over.data.current;
        const newStatus = dropData?.type === "priority-group"
                ? String(dropData.columnId) : targetTask
                    ? targetTask.status : overId;

        // Only allow a status that belongs to this workflow
        // The caller supplies the current workflow's status IDs
        if (!newStatus) return;

        //all the task from the destination of the currently dragged task
        const destinationTasks = tasks.filter((item) => item.status === newStatus)
            .sort((a, b) => a.order - b.order); 

        let updatedTasks: Task[];
        if(task.status === newStatus){
            // Reorder tasks inside the same status
            const oldIndex = destinationTasks.findIndex((item) => item.id === taskId);

            const newIndex = targetTask
                ? destinationTasks.findIndex((item) => item.id === overId)
                : destinationTasks.length - 1;

            if (oldIndex === -1 || newIndex < 0) return;
            //arrayMove = it moves an array item from one position to another
            const reordered = arrayMove(destinationTasks, oldIndex, newIndex);

            updatedTasks = reordered.map((item, index) => ({...item, order: index}));
        }else{
            //move a task to another status
            const sourceTasks = tasks.filter((item) => 
                item.status === task.status && item.id !== taskId).sort((a, b) => a.order - b.order);

            const movedTask = {...task, status: newStatus};

            const targetIndex = targetTask ? destinationTasks.findIndex( (item) => item.id === overId) : destinationTasks.length;
            //splice add an item onto specific order .splice(order, removeTask, newTask)
            const reorderedDestination = [...destinationTasks];
            reorderedDestination.splice(
                targetIndex < 0 ? reorderedDestination.length : targetIndex, 0, movedTask
            );

            updatedTasks = [
                ...sourceTasks.map((item, index) => ({...item, order: index})),
                ...reorderedDestination.map((item, index) => ({...item, order: index})),
            ];
        }

        // Optimistic UI update.
        setTasks((currentTasks) =>
            currentTasks.map((item) =>
                updatedTasks.find((updated) => updated.id === item.id) ?? item
            )
        );

        try{
            await Promise.all(
                updatedTasks.map((item) =>
                    updateTask(item.id, {
                        title: item.title,
                        description: item.description,
                        status: item.status,
                        priority: item.priority,
                        dueDate: item.dueDate,
                        workflowId: item.workflowId,
                        order: item.order,
                    })
                )
            );

            setSuccessMessages("Task order updated successfully!");
            setDragError("");
        }catch(error){
            console.error("Failed to update task order:", error);
            setDragError("Unable to update task order. Please try again.");
            await loadTasks();
        }
    }

    return {tasks, isLoading, error, dragError, successMessages, loadTasks,
        saveTask, removeTask, handleDragEnd,
    };
}