import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Avatar,
  Button,
  Card,
  Dropdown,
  Flex,
  Grid,
  Layout,
  Spin,
  Typography,
} from "antd";
import {
  BankOutlined,
  HomeOutlined,
  MailOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { AccountState } from "../../types/types";
import { useAccount } from "../../store/account/AccountContext";
import { getTokenExpiration, isTokenExpired } from "../../utilities/token";

const { Content, Header } = Layout;
const { Text } = Typography;
const listingAppUrl = import.meta.env.VITE_LISTING_APP_URL?.trim();
const tenantAppUrl = import.meta.env.VITE_TENANT_APP_URL?.trim();
const landlordAppUrl = import.meta.env.VITE_LANDLORD_APP_URL?.trim();
const agentAppUrl = import.meta.env.VITE_AGENT_APP_URL?.trim();
const mainSiteUrl = import.meta.env.VITE_MAIN_SITE_URL?.trim();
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

  const selectedKey = location.pathname.startsWith("/organisations") ? "/organisations" : location.pathname;
  const navLinks = [
    { label: "Listings", href: listingAppUrl },
    { label: "TenantApp", href: tenantAppUrl },
    { label: "OwnerApp", href: landlordAppUrl },
    { label: "AgentApp", href: agentAppUrl },
  ];
  const serviceSwitcherIcon = (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor">
      {[3, 8, 13].flatMap((x) => [3, 8, 13].map((y) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />
      )))}
    </svg>
  );
  const accountName = userDetails ? `${userDetails.firstName} ${userDetails.lastName}` : "Loading account";
  const managementMenuItems = [
    { key: "/", icon: <HomeOutlined />, label: "Home" },
    { key: "/profile", icon: <UserOutlined />, label: "User Profile" },
    { key: "/organisations", icon: <BankOutlined />, label: "Organisations" },
    { key: "/invitations", icon: <MailOutlined />, label: "Invitations" },
    { key: "/settings", icon: <SettingOutlined />, label: "Settings" },
  ];

  return (
    <Layout>
      <Header style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", padding: "0 3.5%", background: "#0c2e47", lineHeight: "normal", height: "54px" }}>
        <a
          href={mainSiteUrl || undefined}
          aria-label="Tante main site"
          title={!mainSiteUrl ? "Configure VITE_MAIN_SITE_URL to enable this link" : undefined}
          style={{ flex: "0 0 auto", color: "#fff", fontSize: "32px", fontWeight: 800, letterSpacing: "-2px", lineHeight: 1, textDecoration: "none" }}
        >
          tante<span style={{ color: "#7ce785" }}>.</span>
        </a>
        <Flex align="center" gap="small" style={{ marginLeft: "auto" }}>
          {screens.xl ? (
            <Flex align="center" gap="middle">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href || "#"}
                  target={link.href?.startsWith("http") ? "_blank" : undefined}
                  rel={link.href?.startsWith("http") ? "noreferrer" : undefined}
                  style={{
                    color: "#fff",
                    fontSize: "15px",
                    fontWeight: 600,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    pointerEvents: link.href ? "auto" : "none",
                    opacity: link.href ? 1 : 0.5,
                  }}
                  title={!link.href ? "Configure this app URL to enable the link" : ""}
                >
                  {link.label}
                </a>
              ))}
            </Flex>
          ) : (
            <Dropdown menu={{ items: navLinks.map((link) => ({
              key: link.label,
              disabled: !link.href,
              label: link.href ? <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a> : link.label,
            })) }} trigger={["click"]}>
              <Button type="text" icon={serviceSwitcherIcon} aria-label="Open apps menu" style={{ color: "white" }} />
            </Dropdown>
          )}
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
