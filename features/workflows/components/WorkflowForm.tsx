"use client";
import { useState } from "react";
import { Plus, Check, X } from "lucide-react";
import { STATUS_OPTIONS, createStatus } from "../types/statusOptions";
import type {Workflow, WorkflowStatus, CreateWorkflow, UpdateWorkflow} from "../types/workflowType";
import { getCurrentUser } from "@/features/auth/action";
import { useTranslations } from "next-intl";

interface WorkflowFormProps {
    editingWorkflow: Workflow | null;
    onClose: () => void;
    onCreate: (workflow: CreateWorkflow) => Promise<Workflow>;
    onUpdate: (id: string, data: UpdateWorkflow) => Promise<Workflow>;
    onSaved: (isNew: boolean) => void;
}

export default function WorkflowForm({editingWorkflow, onClose, onCreate, onUpdate, onSaved}: WorkflowFormProps) {
    const [name, setName] = useState(editingWorkflow?.name ?? "");
    const [description, setDescription] = useState(editingWorkflow?.description ?? "");
    const [statuses, setStatuses] = useState<WorkflowStatus[]>(editingWorkflow
        ? [...editingWorkflow.statuses].sort((a, b) => a.order - b.order) : []); //selected status
    const [customStatus, setCustomStatus] = useState("");
    const [formError, setFormError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const t = useTranslations("workflows");

    // Select or deselect predefined status
    function toggleStatus(title: string) {
        // Check that the status already selected
        const existing = statuses.find((status) => status.title === title);
        if(existing){
            setStatuses((prev) => prev.filter((status) => status.title !== title)
                .map((status, index) => ({...status, order: index}))
            );
            return;
        }
        //status not selected
        const option = STATUS_OPTIONS.find((item) => item.title === title);
        if (!option) return;

        setStatuses((prev) => [...prev, createStatus(option.title, option.isStart,
            option.isCompleted, prev.length)]);
    }

    // Add custom status
    function addCustomStatus() {
        const value = customStatus.trim();
        if (!value) return;
        if(statuses.some((status) => status.title.toLowerCase() === value.toLowerCase())){
            setFormError("This status already exists.");
            return;
        }
        setStatuses((prev) => [...prev, createStatus(value, false, false, prev.length)]);
        setCustomStatus("");
        setFormError("");
    }

    // Remove status
    function removeStatus(id: string) {
        setStatuses((prev) => prev.filter((status) => status.id !== id)
            .map((status, index) => ({...status, order: index}))
        );
    }

    // Save workflow
    async function handleSubmit() {
        setFormError("");
        if(!name.trim()){
            setFormError("Workflow name is required.");
            return;
        }
        if(statuses.length === 0){
            setFormError("Select at least one status.");
            return;
        }
        if(statuses.filter((item) => item.isStart).length !== 1){
            setFormError("Select exactly one starting status.");
            return;
        }
        if(statuses.filter((item) => item.isCompleted).length !== 1){
            setFormError("Select exactly one completed status.");
            return;
        }

        try{
            setIsSaving(true);
            if(editingWorkflow){
                await onUpdate(editingWorkflow.id, {
                    name: name.trim(),
                    description: description.trim(),
                    statuses,
                });
                onSaved(false);
            }else{
                const user = await getCurrentUser();
                if(!user){
                    setFormError("Please log in again.");
                    return;
                }
                await onCreate({
                    name: name.trim(),
                    description: description.trim(),
                    userId: user.id,
                    statuses,
                });
                onSaved(true);
            }
            onClose();
        }catch{
            setFormError("Unable to save workflow. Please try again.");
        }finally{
            setIsSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-slate-900">

                {/* Fixed Heading */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <h2 className="text-2xl font-semibold text-primary-text dark:text-white">
                        {editingWorkflow ? t("editWorkflow") : t("createWorkflow")}
                    </h2>

                    <button type="button" onClick={onClose} disabled={isSaving}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Scrollable Form Content */}
                <div className="min-h-0 flex-1 overflow-y-auto p-6">
                    <div className="space-y-5">
                        {/* Workflow Name */}
                        <div>
                            <label className="mb-2 block text-base font-semibold">
                                {t("workflowName")}
                            </label>
                            <input value={name} onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Software Development"
                                className="w-full rounded-lg border border-slate-300 p-2 text-base dark:border-slate-700 dark:bg-slate-800"/>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block text-base font-semibold">
                                {t("workflowDescription")}
                            </label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe this workflow" rows={3}
                                className="w-full rounded-lg border border-slate-300 p-3 text-base dark:border-slate-700 dark:bg-slate-800 resize-none"/>
                        </div>

                        {/* Predefined Statuses */}
                        <div>
                            <h3 className="mb-3 text-lg font-semibold">
                                {t("workflowStatus")}
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                                {STATUS_OPTIONS.map((option) => {
                                    const selected = statuses.some((item)=>item.title === option.title);

                                    return (
                                        <button key={option.title} type="button"
                                            onClick={() => toggleStatus(option.title)}
                                            className={`rounded-lg border p-2 text-left text-base cursor-pointer ${selected ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950" : "border-slate-200 dark:border-slate-700"}`}>
                                            <div className="flex items-center gap-2">
                                                {selected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                                                {option.title}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Custom Status */}
                        <div>
                            <label className="mb-2 block text-base font-semibold">
                                {t("addStatus")}
                            </label>
                            <div className="flex gap-2">
                                <input value={customStatus}
                                    onChange={(e) => setCustomStatus(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter") {
                                        e.preventDefault();
                                        addCustomStatus();
                                    }}}
                                    placeholder="e.g. In Review"
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 p-2 text-base dark:border-slate-700 dark:bg-slate-800"/>

                                <button type="button" onClick={addCustomStatus}
                                    className="flex items-center gap-1 rounded-lg bg-slate-800 px-4 text-base font-medium text-white cursor-pointer hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-500">
                                    <Plus className="h-4 w-4" />
                                    {t("add")}
                                </button>
                            </div>
                        </div>

                        {/* Selected Statuses */}
                        {statuses.length > 0 && (
                            <div>
                                <h3 className="mb-3 text-lg font-semibold">
                                    {t("selectedStatuses")}
                                </h3>
                                <div className="space-y-2">
                                    {[...statuses].sort((a, b) => a.order - b.order)
                                        .map((status) => (
                                            <div key={status.id}
                                                className="flex items-center justify-between rounded-lg bg-slate-100 p-3 text-base dark:bg-slate-800">
                                                <span>{status.title}</span>

                                                <button type="button"
                                                    onClick={() => removeStatus(status.id)}
                                                    className="text-sm font-medium text-red-500 cursor-pointer hover:underline">
                                                    {t("remove")}
                                                </button>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Fixed footer */}
                <div className="flex shrink-0 items-center justify-end border-t border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    {/* Form Error */}
                    <div className={`flex w-full items-center ${formError ? "justify-between" : "justify-end"}`}>
                        {formError && (
                            <p className="text-base text-red-500 py-2">
                                {formError}
                            </p>
                        )}
                        <div className="flex justify-end">
                            <button type="button" onClick={handleSubmit} disabled={isSaving}
                                className="rounded-lg bg-primary px-5 py-2 text-base font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                                    {isSaving ? "Saving..." : t("saveworkflow")}
                            </button>
                        </div>
                    </div>  
                </div>
            </div>
        </div>
    );
}