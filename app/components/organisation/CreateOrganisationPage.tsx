import { useState } from "react";
import { ArrowLeftOutlined, RightOutlined } from "@ant-design/icons";
import { Button, Card, Col, Divider, Form, Input, Row, Select, Space, Typography, notification } from "antd";
import { useNavigate } from "react-router-dom";
import { createOrganisation } from "../../services/organisationService";
import { useAccount } from "../../store/account/AccountContext";
import { OrganizationCreateDTO } from "../../types/organisation";
import PageLayout from "../PageLayout";

export default function CreateOrganisationPage() {
  const navigate = useNavigate();
  const { state } = useAccount();
  const [notificationApi, contextHolder] = notification.useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreateOrganisation(values: OrganizationCreateDTO) {
    setIsSubmitting(true);
    try {
      const created = await createOrganisation(state.accountDetails, values, notificationApi);
      if (created) navigate("/organisations");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageLayout title="Create New Organisation" description="Enter your organisation details to get started."
      actions={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/organisations")} disabled={isSubmitting}>Back to organisations</Button>}>
      {contextHolder}
      <Card title="Organisation details">
        <Form layout="vertical" size="large" onFinish={handleCreateOrganisation}>
          <Row gutter={[16, 0]}>
            <Col xs={24} md={12}>
              <Form.Item label="Organisation Name" name="name" rules={[{ required: true, message: "Please input the organisation name!" }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Business Email" name="businessEmail" rules={[{ required: true, message: "Please input the business email!" }]}>
                <Input type="email" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Organisation Type" name="type" rules={[{ required: true, message: "Please select the organisation type!" }]}>
                <Select placeholder="Select Type" options={[
                  { value: "CONSTRUCTION_COMPANY", label: "Construction Company" },
                  { value: "PROPERTY_MANAGER", label: "Property Manager" },
                  { value: "REAL_ESTATE_AGENCY", label: "Real Estate Agency" },
                  { value: "SUPPLIER", label: "Supplier" },
                  { value: "CONTRACTOR", label: "Contractor" },
                  { value: "CONSULTANT", label: "Consultant" },
                  { value: "OTHER", label: "Other" },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Divider />
          <Typography.Title level={5}>Business address</Typography.Title>
          <Form.Item label="Street Number" name={["address", "streetNumber"]}><Input /></Form.Item>
          <Form.Item label="Street Name" name={["address", "streetName"]} rules={[{ required: true, message: "Please input the street name!" }]}><Input /></Form.Item>
          <Form.Item label="Ward" name={["address", "ward"]} rules={[{ required: true, message: "Please input the ward!" }]}><Input /></Form.Item>
          <Form.Item label="City" name={["address", "city"]} rules={[{ required: true, message: "Please input the city!" }]}><Input /></Form.Item>
          <Form.Item label="Region" name={["address", "region"]} rules={[{ required: true, message: "Please input the region!" }]}><Input /></Form.Item>
          <Form.Item label="Postal Code" name={["address", "postalCode"]}><Input /></Form.Item>
          <Form.Item label="Country" name={["address", "country"]} rules={[{ required: true, message: "Please input the country!" }]}><Input /></Form.Item>
          <Space wrap>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>Create Organisation <RightOutlined /></Button>
            <Button onClick={() => navigate("/organisations")} disabled={isSubmitting}>Cancel</Button>
          </Space>
        </Form>
      </Card>
    </PageLayout>
  );
}
