import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import CaddyList from "@/app/components/caddy/caddylist";
import { Group, GroupContent, GroupTitle } from "@/lib/components/web/react/uicustom/group";

export default async function CaddyManagementPage({ params }: { params: Promise<{ location: string }> }) {
  const [{ location }, session] = await Promise.all([params, auth()]);
  if (session?.user?.role !== "ADMIN")
    redirect(`/${location}/console/forbidden`);

  return (
    <Group className="flex w-full">
      <GroupTitle>Caddies</GroupTitle>
      <GroupContent>
        <CaddyList />
      </GroupContent>
    </Group>
  );
}
