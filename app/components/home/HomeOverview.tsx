import { Typography } from "antd";
import { useAccount } from "../../store/account/AccountContext";

const { Title, Text, Paragraph } = Typography;

export default function HomeOverview() {
  const { state } = useAccount();
  const user = state.accountDetails?.userDetails;
  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim();

  return (
    <div style={{ textAlign: "center", paddingTop: "60px" }}>
      <Title level={1}>Welcome, {fullName}</Title>
      <Paragraph type="secondary" style={{ fontSize: "16px" }}>
        You are logged in to your account
      </Paragraph>
    </div>
  );
}
