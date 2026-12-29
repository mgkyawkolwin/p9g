import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import CaddyAssignments from "@/app/components/caddy/caddyassignments";
import { Group, GroupContent, GroupTitle } from "@/lib/components/web/react/uicustom/group";

export default async function CaddyManagementPage({ params }: { params: Promise<{ location: string }> }) {
  const [{ location }, session] = await Promise.all([params, auth()]);
  if (session?.user?.role !== "ADMIN")
    redirect(`/${location}/console/forbidden`);

  return (
    <Group className="flex w-full">
      <GroupTitle>C&amp;M</GroupTitle>
      <GroupContent>
        <CaddyAssignments />
      </GroupContent>
    </Group>
  );
}
