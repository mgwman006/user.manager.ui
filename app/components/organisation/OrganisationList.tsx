import { useState } from 'react';
import { Alert, Button, Card, Col, Empty, Flex, Form, Input, Modal, Row, Select, Spin, Tag, Typography } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAccount } from '../../store/account/AccountContext';
import { InvitationCreateRequestDTO, MembershipDetailsDTO } from '../../types/types';
import { NotificationInstance } from 'antd/es/notification/interface';
import { inviteOrganisationMember } from '../../services/organisationService';
import OrganisationMembers from './OrganisationMembers';

type OrganisationListProps = {
  membershipsData: MembershipDetailsDTO[];
  notificationApi: NotificationInstance;
  loading: boolean;
  loadFailed: boolean;
  onRefresh: () => void;
};

const { Text } = Typography;

export default function OrganisationList({ membershipsData, notificationApi, loading, loadFailed, onRefresh }: OrganisationListProps) {
  const navigate = useNavigate();
  const [selectedOrganisation, setSelectedOrganisation] = useState<MembershipDetailsDTO | null>(null);
  const [openOrganisations, setOpenOrganisations] = useState<string[]>([]);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [membershipForm] = Form.useForm<Omit<InvitationCreateRequestDTO, "adminUserId">>();
  const { state } = useAccount();

  async function handleAddMember(values: Omit<InvitationCreateRequestDTO, "adminUserId">): Promise<void> {
    if (!selectedOrganisation) {
      return;
    }
    setIsAddingMember(true);
    try {
      const invitation = await inviteOrganisationMember(
        state.accountDetails, selectedOrganisation.organizationId, values, notificationApi,
      );
      if (invitation) {
        notificationApi.success({
          message: "Invitation sent",
          description: `An invitation was sent to join ${selectedOrganisation.organizationName}.`,
        });
        setSelectedOrganisation(null);
        membershipForm.resetFields();
      }
    } finally {
      setIsAddingMember(false);
    }
  }


  return (
    <Flex vertical gap="middle">
      <Flex justify="space-between" align="center" wrap="wrap" gap="middle">
        <Typography.Title level={4}>Your Organisations</Typography.Title>
        <Flex gap="small" wrap="wrap">
          <Button icon={<ReloadOutlined />} onClick={onRefresh} disabled={loading}>Refresh</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate("/organisations/create")}>
            Create New Organisation
          </Button>
        </Flex>
      </Flex>

      <Card>
        {loading ? (
          <Flex justify="center"><Spin size="large" /></Flex>
        ) : loadFailed ? (
          <Alert type="error" message="Unable to load organisations" action={<Button onClick={onRefresh}>Retry</Button>} />
        ) : membershipsData.length === 0 ? (
          <Empty description="No organisations yet">
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate("/organisations/create")}>Create Organisation</Button>
          </Empty>
        ) : (
          <Flex vertical gap="middle">
            <div><Tag>{membershipsData.length} {membershipsData.length === 1 ? "organisation" : "organisations"}</Tag></div>
            {membershipsData.map((item) => {
              const key = String(item.organizationId);
              const isOpen = openOrganisations.includes(key);
              return (
                <Card size="small" key={key}>
                  <Flex vertical gap="middle">
                    <Row align="middle" gutter={[8, 8]}>
                      <Col xs={24} md={12}>
                        <Typography.Paragraph strong ellipsis={{ tooltip: item.organizationName }}>{item.organizationName || "Unnamed Organisation"}</Typography.Paragraph>
                      </Col>
                      <Col xs={24} md={12}>
                        <Flex align="center" wrap="wrap" gap="small">
                          {item.membershipRole && <Tag>Role: {item.membershipRole}</Tag>}
                          <Button
                            aria-expanded={isOpen}
                            aria-controls={`organisation-members-${key}`}
                            onClick={() => setOpenOrganisations((keys) => isOpen ? keys.filter((id) => id !== key) : [...keys, key])}
                          >
                            {isOpen ? "Hide members" : "Show members"}
                          </Button>
                        </Flex>
                      </Col>
                    </Row>
                    {isOpen && (
                      <Flex vertical gap="middle" id={`organisation-members-${key}`}>
                        <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                          <Text strong>Members</Text>
                          {(item.membershipRole === "OWNER" || item.membershipRole === "ADMIN") && (
                            <Button icon={<PlusOutlined />} onClick={() => setSelectedOrganisation(item)}>Add member</Button>
                          )}
                        </Flex>
                        <OrganisationMembers organisationId={item.organizationId} token={state.accountDetails?.token} notificationApi={notificationApi} />
                      </Flex>
                    )}
                  </Flex>
                </Card>
              );
            })}
          </Flex>
        )}
      </Card>

      <Modal
        title={`Invite member to ${selectedOrganisation?.organizationName ?? "organisation"}`}
        open={selectedOrganisation !== null}
        onCancel={() => { setSelectedOrganisation(null); membershipForm.resetFields(); }}
        closable={!isAddingMember}
        maskClosable={!isAddingMember}
        keyboard={!isAddingMember}
        footer={null}
      >
        <Form form={membershipForm} layout="vertical" onFinish={handleAddMember} initialValues={{ role: "MEMBER" }}>
          <Form.Item
            label="Invitee's phone number"
            name="phoneNumber"
            rules={[
              { required: true, message: "Please enter the user's phone number." },
              { pattern: /^(?:0[0-9]{9}|\+?255[0-9]{9})$/, message: "Enter a valid Tanzanian phone number." },
            ]}
          >
            <Input placeholder="0712345678" />
          </Form.Item>
          <Form.Item name="role" label="Role">
            <Select options={[
              { value: "MEMBER", label: "Member" },
              { value: "ADMIN", label: "Admin" },
            ]} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={isAddingMember}>Send invitation</Button>
        </Form>
      </Modal>

    </Flex>
  );
}
