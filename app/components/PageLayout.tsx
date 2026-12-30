import { Col, Flex, Row, Typography } from "antd";
import type { ReactNode } from "react";

type Props = {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function PageLayout({ title, description, actions, children }: Props) {
  return (
    <Row justify="center">
      <Col xs={24} xl={22} xxl={20}>
        <Flex vertical gap="large">
          {(title || description || actions) && (
            <Flex justify="space-between" align="center" wrap="wrap" gap="middle">
              <Flex vertical>
                {title && <Typography.Title level={2}>{title}</Typography.Title>}
                {description && <Typography.Text type="secondary">{description}</Typography.Text>}
              </Flex>
              {actions}
            </Flex>
          )}
          {children}
        </Flex>
      </Col>
    </Row>
  );
}
