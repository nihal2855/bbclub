import DashboardShell from "@/components/DashboardShell";

export const metadata = {
    title: "Dashboard | BUFT Business Club",
    robots: {
        index: false,
        follow: false,
    },
};

export default function DashboardLayout({ children }) {
    return <DashboardShell>{children}</DashboardShell>;
}
