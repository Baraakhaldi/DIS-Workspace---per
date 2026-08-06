import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import StoryPage from "@/pages/story";
import ApplyPage from "@/pages/apply";
import SubmitPage from "@/pages/submit";
import SubmitEditPage from "@/pages/submit-edit";
import NewsPage from "@/pages/news";
import RegulationsPage from "@/pages/regulations";
import SignInUpPage from "@/pages/sign-in-up";
import SignUpPage from "@/pages/sign-up";
import AdminLoginPage from "@/pages/admin-login";
import AdminDashboardPage from "@/pages/admin-dashboard";
import AdminInitiativeListingPage from "@/pages/admin-initiative-listing";
import AdminDatabasesPage from "@/pages/admin-databases";
import InitiativeLeaderPage from "@/pages/initiative-leader";
import UserDashboardPage from "@/pages/user-dashboard";
import UserProfilePage from "@/pages/user-profile";
import UserInitiativePage from "@/pages/user-initiative";
import InitiativeDashboardPage from "@/pages/initiative-dashboard";
import FinanceAttachmentPage from "@/pages/finance-attachment";
import { UserRoute } from "@/components/UserRoute";
import { CustomCursor } from "@/components/custom-cursor";
import { ThemeProvider } from "@/lib/theme-context";
import { LanguageProvider } from "@/lib/i18n";
import { UserInitiativeProvider } from "@/contexts/UserInitiativeContext";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/story" component={StoryPage} />
      <Route path="/apply" component={ApplyPage} />
      <Route path="/apply/intro-slides" component={ApplyPage} />
      <Route path="/submit" component={SubmitPage} />
      <Route path="/submit/edit" component={SubmitEditPage} />
      <Route path="/sign-in" component={SignInUpPage} />
      <Route path="/sign-in-up" component={SignInUpPage} />
      <Route path="/sign-up" component={SignUpPage} />
      <Route path="/news" component={NewsPage} />
      <Route path="/regulations" component={RegulationsPage} />
      <Route path="/initiative-leader" component={InitiativeLeaderPage} />
      <Route path="/guidebook" component={NotFound} />
      <Route path="/guidebook/:rest*" component={NotFound} />
      <Route path="/budget-setup" component={NotFound} />
      <Route path="/budget-setup/:rest*" component={NotFound} />
      <Route path="/user">{() => <UserRoute><UserDashboardPage /></UserRoute>}</Route>
      <Route path="/user/profile">{() => <UserRoute><UserProfilePage /></UserRoute>}</Route>
      <Route path="/user/initiative">{() => <UserRoute><UserInitiativePage /></UserRoute>}</Route>
      <Route path="/dashboard/:slug/finance/attachment/:entryId">{() => <UserRoute><FinanceAttachmentPage /></UserRoute>}</Route>
      <Route path="/dashboard/:slug">{() => <UserRoute><InitiativeDashboardPage /></UserRoute>}</Route>
      <Route path="/sections" component={NotFound} />
      <Route path="/admin" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit-form" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/users" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/library" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/setup" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/initiatives" component={AdminInitiativeListingPage} />
      <Route path="/admin/dashboard/databases" component={AdminDatabasesPage} />
      <Route path="/:slug/:subpage" component={Home} />
      <Route path="/:slug" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <UserInitiativeProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
                <Toaster />
                <CustomCursor />
              </WouterRouter>
            </UserInitiativeProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
