import { Card, Descriptions } from "antd";
import { useAccount } from "../../store/account/AccountContext";
import PageLayout from "../PageLayout";

export default function UserProfile() {
  const { state } = useAccount();
  const account = state.accountDetails;
  const user = account?.userDetails;

  return (
    <PageLayout title="User Profile" description="View the personal and account details associated with your profile.">
      <Card title="Personal details">
        <Descriptions column={{ xs: 1, sm: 2 }} layout="vertical">
          <Descriptions.Item label="First name">{user?.firstName || "—"}</Descriptions.Item>
          <Descriptions.Item label="Last name">{user?.lastName || "—"}</Descriptions.Item>
          <Descriptions.Item label="Email">{account?.email || "—"}</Descriptions.Item>
          <Descriptions.Item label="Phone number">{account?.phoneNumber || user?.phoneNumber || "—"}</Descriptions.Item>
          <Descriptions.Item label="Account status">{account?.enabled ? "Active" : "Inactive"}</Descriptions.Item>
        </Descriptions>
      </Card>
    </PageLayout>
  );
}
