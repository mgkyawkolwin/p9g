import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import EmployeeList from "@/app/components/hr/employeelist";
import { Group, GroupContent, GroupTitle } from "@/lib/components/web/react/uicustom/group";

export default async function HumanResourcesPage({ params }: { params: Promise<{ location: string }> }) {
  const [{ location }, session] = await Promise.all([params, auth()]);
  if (session?.user?.role !== "ADMIN")
    redirect(`/${location}/console/forbidden`);

  return (
    <Group className="flex w-full">
      <GroupTitle>Human Resource</GroupTitle>
      <GroupContent>
        <EmployeeList />
      </GroupContent>
    </Group>
  );
}
