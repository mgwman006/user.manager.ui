import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Avatar,
  Card,
  Dropdown,
  Flex,
  Grid,
  Layout,
  Spin,
} from "antd";
import {
  BankOutlined,
  MailOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { AccountState } from "../../types/types";
import { useAccount } from "../../store/account/AccountContext";
import { getTokenExpiration, isTokenExpired } from "../../utilities/token";

const { Content, Header } = Layout;
export default function Home() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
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

  const selectedKey = location.pathname.startsWith("/organisations") ? "/" : location.pathname;
  const accountName = userDetails ? `${userDetails.firstName} ${userDetails.lastName}` : "Loading account";
  const managementMenuItems = [
    { key: "/", icon: <BankOutlined />, label: "Organisations" },
    { key: "/profile", icon: <UserOutlined />, label: "User Profile" },
    { key: "/invitations", icon: <MailOutlined />, label: "Invitations" },
    { key: "/settings", icon: <SettingOutlined />, label: "Settings" },
  ];

  return (
    <Layout>
      <Header style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", padding: "0 3.5%", background: "#0c2e47", lineHeight: "normal", height: "54px" }}>
        <button
          type="button"
          aria-label="Go to organisations"
          onClick={() => navigate("/")}
          style={{ flex: "0 0 auto", color: "#fff", fontSize: "32px", fontWeight: 800, letterSpacing: "-2px", lineHeight: 1, background: "none", border: 0, padding: 0, cursor: "pointer" }}
        >
          tante<span style={{ color: "#7ce785" }}>.</span>
        </button>
        <Flex align="center" gap="small" style={{ marginLeft: "auto" }}>
          <Dropdown
            menu={{
              selectedKeys: [selectedKey],
              items: managementMenuItems,
              onClick: ({ key }) => navigate(key),
            }}
            trigger={["click"]}
          >
            <button
              type="button"
              aria-label="Open management menu"
              title={accountName}
              style={{ background: "none", border: 0, padding: 0, lineHeight: 0, cursor: "pointer" }}
            >
              <Avatar icon={<UserOutlined />} />
            </button>
          </Dropdown>
        </Flex>
      </Header>
      <Content>
        <Card variant="borderless" size={screens.md ? "default" : "small"}>
          {accountDetails && !accountStateString && !isTokenExpired(accountDetails.token) ? <Outlet /> : <Flex align="center" justify="center"><Spin size="large" /></Flex>}
        </Card>
      </Content>
    </Layout>
  );
}
