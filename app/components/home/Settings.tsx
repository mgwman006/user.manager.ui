import { Button, Card, Descriptions, Flex, Typography } from "antd";
import { useAccount } from "../../store/account/AccountContext";
import PageLayout from "../PageLayout";

const { Text } = Typography;
export default function Settings() {
  const { state, requireAuthentication } = useAccount();
  const account = state.accountDetails;

  return (
    <PageLayout title="Settings" description="Review your account access and sign-in session.">
      <Card title="Account access">
        <Flex vertical gap="large">
          <Descriptions column={{ xs: 1, sm: 2 }} layout="vertical">
            <Descriptions.Item label="Email">{account?.email || "—"}</Descriptions.Item>
            <Descriptions.Item label="Phone number">{account?.phoneNumber || "—"}</Descriptions.Item>
            <Descriptions.Item label="Session status">
              <Text type="success">Signed in</Text>
            </Descriptions.Item>
          </Descriptions>
          <div>
            <Button danger onClick={() => requireAuthentication()}>Sign out</Button>
          </div>
        </Flex>
      </Card>
    </PageLayout>
  );
}
