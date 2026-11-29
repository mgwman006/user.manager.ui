import { useEffect } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Avatar,
  Button,
  Image,
  Layout,
  Menu,
  Space,
  Spin,
  Typography,
} from "antd";
import {
  BankOutlined,
  HomeOutlined,
  KeyOutlined,
  MailOutlined,
  SettingOutlined,
  ShopOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { AccountState } from "../../types/types";
import { useAccount } from "../../store/account/AccountContext";
import { getTokenExpiration, isTokenExpired } from "../../utilities/token";

const { Content, Header, Sider } = Layout;
const { Text } = Typography;
const listingAppUrl = import.meta.env.VITE_LISTING_APP_URL?.trim();
const tenantAppUrl = import.meta.env.VITE_TENANT_APP_URL?.trim();
const landlordAppUrl = import.meta.env.VITE_LANDLORD_APP_URL?.trim();
export default function Home() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, dispatch, requireAuthentication } = useAccount();
  const accountStateString = searchParams.get("state");
  const accountDetails = state.accountDetails;
  const userDetails = accountDetails?.userDetails;

  useEffect(() => {
    if (!accountStateString) {
      if (!accountDetails) {
        requireAuthentication();
      } else if (isTokenExpired(accountDetails.token)) {
        requireAuthentication("Your sign-in session has expired. Please sign in again.");
      } else if (!accountDetails.userDetails?.firstName?.trim() || !accountDetails.userDetails?.lastName?.trim()) {
        requireAuthentication("Your sign-in state is incomplete. Please sign in again.");
      }
      return;
    }

    try {
      const receivedAccountState: AccountState = JSON.parse(accountStateString);
      const details = receivedAccountState.accountDetails;

      if (!details) {
        throw new Error("Account state payload is missing accountDetails");
      }

      if (isTokenExpired(details.token)) {
        requireAuthentication("Your sign-in session has expired. Please sign in again.");
        return;
      }

      if (!details.userDetails?.firstName?.trim() || !details.userDetails?.lastName?.trim()) {
        requireAuthentication("Your sign-in state is incomplete. Please sign in again.");
        return;
      }

      if (!accountDetails || accountDetails.token !== details.token || !accountDetails.userDetails) {
        dispatch({ type: "FETCH_SUCCESS", payload: details });
      }
      const remainingParams = new URLSearchParams(searchParams);
      remainingParams.delete("state");
      const search = remainingParams.toString();
      navigate({ pathname: location.pathname, search: search ? `?${search}` : "", hash: location.hash }, { replace: true });
    } catch (error) {
      console.error("Failed to parse account state from URL", error);
      requireAuthentication("The sign-in response was invalid. Please try again.");
    }
  }, [accountStateString, accountDetails, dispatch, requireAuthentication, navigate, location.pathname, location.hash, searchParams]);

  useEffect(() => {
    if (accountStateString || !accountDetails?.token) {
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const checkExpiration = () => {
      clearTimeout(timer);
      const expiration = getTokenExpiration(accountDetails.token);
      if (expiration === undefined || Date.now() >= expiration) {
        requireAuthentication("Your sign-in session has expired. Please sign in again.");
        return;
      }
      timer = setTimeout(checkExpiration, Math.min(expiration - Date.now(), 2_147_483_647));
    };

    checkExpiration();
    window.addEventListener("focus", checkExpiration);
    document.addEventListener("visibilitychange", checkExpiration);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", checkExpiration);
      document.removeEventListener("visibilitychange", checkExpiration);
    };
  }, [accountStateString, accountDetails?.token, requireAuthentication]);

  const selectedKey = location.pathname === "/" ? "/" : location.pathname;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider breakpoint="lg" collapsedWidth="0" theme="dark">
        <div className="dashboard-brand">
          <Image preview={false} src="/tante-logo.svg" width={100} height={30} />
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={({ key }) => navigate(key)}
          items={[
            { key: "/", icon: <HomeOutlined />, label: "Home" },
            { key: "/profile", icon: <UserOutlined />, label: "User Profile" },
            { key: "/organisations", icon: <BankOutlined />, label: "Organisations" },
            { key: "/invitations", icon: <MailOutlined />, label: "Invitations" },
            { key: "/settings", icon: <SettingOutlined />, label: "Settings" },
          ]}
        />
      </Sider>
      <Layout>
        <Header className="dashboard-header">
          <Text strong className="dashboard-header-title">User Manager</Text>
          <Space size="small" style={{ marginInlineStart: "auto", marginInlineEnd: 16 }}>
            <Button
              type="text"
              icon={<ShopOutlined />}
              href={listingAppUrl || undefined}
              target="_blank"
              rel="noreferrer"
              disabled={!listingAppUrl}
              title={!listingAppUrl ? "Configure VITE_LISTING_APP_URL to enable this link" : undefined}
            >
              Listings
            </Button>
            <Button
              type="text"
              icon={<KeyOutlined />}
              href={tenantAppUrl || undefined}
              target="_blank"
              rel="noreferrer"
              disabled={!tenantAppUrl}
              title={!tenantAppUrl ? "Configure VITE_TENANT_APP_URL to enable this link" : undefined}
            >
              Tenant app
            </Button>
            <Button
              type="text"
              icon={<BankOutlined />}
              href={landlordAppUrl || undefined}
              target="_blank"
              rel="noreferrer"
              disabled={!landlordAppUrl}
              title={!landlordAppUrl ? "Configure VITE_LANDLORD_APP_URL to enable this link" : undefined}
            >
              Landlord app
            </Button>
          </Space>
          <div className="dashboard-user">
            <Avatar icon={<UserOutlined />} />
            <Text className="dashboard-user-name">
              {userDetails ? `${userDetails.firstName} ${userDetails.lastName}` : "Loading account"}
            </Text>
          </div>
        </Header>
        <Content className="dashboard-content">
          {accountDetails && !accountStateString && !isTokenExpired(accountDetails.token) ? <Outlet /> : <div className="dashboard-loading"><Spin size="large" /></div>}
        </Content>
      </Layout>
    </Layout>
  );
}
