"use client";
import TranslatedText from "@/features/i18n/components/TranslatedText";
import { useState } from "react";
import Link from "next/link";
import { Bell, CalendarDays } from "lucide-react";
import { useTasks } from "@/features/tasks/hooks/useTasks";
import { useWorkflows } from "@/features/workflows/hooks/useWorkflows";
import { getDueDateInfo } from "@/features/notification/components/DueDateNotifications";

type NotificationFilter = "all" | "overdue" | "today" | "soon";
const NOTIFICATIONS_PER_PAGE = 5;

export default function NotificationList() {
    const [selectedFilter, setSelectedFilter] = useState<NotificationFilter>("all");
    const [currentPage, setCurrentPage] = useState(1);

    // Get the currently selected workflow
    const { activeWorkflow } = useWorkflows();
    // Load tasks belonging to that workflow
    const { tasks } = useTasks(activeWorkflow?.id ?? "");
    // Find completed status IDs dynamically
    const completedStatusIds = activeWorkflow?.statuses
        .filter((status) => status.isCompleted)
        .map((status) => status.id) ?? [];

    // Filter and sort notifications
    const notifications = tasks.filter((task) => {
        if (!task.dueDate) return false;

        // Exclude completed tasks
        if(completedStatusIds.includes(task.status)){
            return false;
        }
        return getDueDateInfo(task.dueDate) !== null;
    }).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));

    // Count notifications for each filter
    const filterCounts = {
        all: notifications.length,
        overdue: notifications.filter((task) => getDueDateInfo(task.dueDate!)?.label === "Overdue").length,
        today: notifications.filter((task) => getDueDateInfo(task.dueDate!)?.label === "Due today").length,
        soon: notifications.filter((task) => getDueDateInfo(task.dueDate!)?.label === "Due soon").length,
    };

    // Apply selected filter
    const filteredNotifications = notifications.filter((task) => {
        const dueDateInfo = getDueDateInfo(task.dueDate!)!;

        if(selectedFilter === "overdue"){
            return dueDateInfo.label === "Overdue";
        }

        if(selectedFilter === "today"){
            return dueDateInfo.label === "Due today";
        }

        if(selectedFilter === "soon"){
            return dueDateInfo.label === "Due soon";
        }

        return true;
    });

    // Pagination calculations
    const totalPages = Math.max(1,Math.ceil(filteredNotifications.length / NOTIFICATIONS_PER_PAGE));
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const startIndex = (safeCurrentPage - 1) * NOTIFICATIONS_PER_PAGE;
    const endIndex = startIndex + NOTIFICATIONS_PER_PAGE;
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

    const filters: { id: NotificationFilter; label: string }[] = [
        { id: "all", label: "All Notifications" },
        { id: "overdue", label: "Overdue" },
        { id: "today", label: "Due Today" },
        { id: "soon", label: "Due Soon" },
    ];

    return (
        <div className="w-full p-4 sm:p-6">
            {/* Page Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary-dark-text">
                    Due Date Notifications
                </h1>

                <p className="mt-1 text-sm text-slate-500 dark:text-secondary-dark-text">
                    View and filter your overdue and upcoming tasks.
                </p>
            </div>

            {/* Filter and Notification List */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[220px_minmax(0,1fr)]">

                {/* Left Side: Filters */}
                <aside className="h-fit rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                    <h2 className="mb-3 text-base font-semibold text-slate-800 dark:text-primary-dark-text">
                        Filters
                    </h2>

                    <div className="space-y-2">
                        {filters.map((filter) => (
                            <button key={filter.id} type="button" onClick={() => {
                                    setSelectedFilter(filter.id);
                                    setCurrentPage(1);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                                    selectedFilter === filter.id
                                        ? "bg-blue-50 font-medium text-blue-600 dark:bg-slate-700 dark:text-blue-400"
                                        : "text-slate-600 hover:bg-slate-100 dark:text-secondary-dark-text dark:hover:bg-slate-700"
                                }`}>
                                <span>{filter.label}</span>

                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-600 dark:text-slate-200">
                                    {filterCounts[filter.id]}
                                </span>
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Right Side: Notification List */}
                <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">

                    {/* List Header */}
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 dark:border-slate-700">
                        <h2 className="font-semibold text-slate-800 dark:text-primary-dark-text">
                            {filters.find((filter) => filter.id === selectedFilter)?.label}
                        </h2>

                        <span className="text-sm text-slate-500 dark:text-secondary-dark-text">
                            {filteredNotifications.length} notifications
                        </span>
                    </div>

                    {/* Notifications */}
                    <div className="max-h-[650px] overflow-y-auto">
                        {paginatedNotifications.length === 0 ? (
                            <div className="px-4 py-12 text-center">
                                <Bell className="mx-auto mb-3 h-9 w-9 text-slate-300 dark:text-primary-dark-text" />

                                <p className="text-sm font-medium text-slate-700 dark:text-third-dark-text">
                                    {notifications.length === 0
                                        ? "You're all caught up!"
                                        : "No notifications found"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500 dark:text-secondary-dark-text">
                                    {notifications.length === 0
                                        ? "No overdue or upcoming tasks."
                                        : "There are no notifications for this filter."}
                                </p>
                            </div>
                        ) : (
                            paginatedNotifications.map((task) => {
                                const dueDateInfo = getDueDateInfo(task.dueDate!)!;

                                const formattedDate = new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                });

                                return (
                                    <Link key={task.id} href={`/tasks/tasks/${task.id}`}
                                        className="block border-b border-slate-100 px-4 py-4 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/50">
                                        <div className="flex items-start gap-3">
                                            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-slate-500 dark:text-secondary-dark-text" />

                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium text-slate-800 dark:text-primary-dark-text">
                                                    <TranslatedText text={task.title}
                                                        entityType="task" entityId={task.id}
                                                        field="title"/>
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-secondary-dark-text">
                                                    Due: {formattedDate}
                                                </p>
                                            </div>

                                            <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${dueDateInfo.style}`}>
                                                {dueDateInfo.label}
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>

                    {/* Pagination */}
                    {filteredNotifications.length > 0 && (
                        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-700">
                            <p className="text-sm text-slate-500 dark:text-secondary-dark-text">
                                Showing {startIndex + 1}–{Math.min(endIndex, filteredNotifications.length)} of {filteredNotifications.length}
                            </p>

                            <div className="flex items-center gap-3">
                                <button type="button" disabled={safeCurrentPage === 1}
                                    onClick={() => setCurrentPage((prev) => prev - 1)}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-secondary-dark-text dark:hover:bg-slate-700 cursor-pointer">
                                    Previous
                                </button>

                                <span className="text-sm text-slate-600 dark:text-secondary-dark-text">
                                    {safeCurrentPage} / {totalPages}
                                </span>

                                <button type="button" disabled={safeCurrentPage === totalPages}
                                    onClick={() => setCurrentPage((prev) => prev + 1)}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-secondary-dark-text dark:hover:bg-slate-700 cursor-pointer">
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
