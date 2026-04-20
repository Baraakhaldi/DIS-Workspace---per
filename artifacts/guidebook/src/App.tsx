import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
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
import GuidebookPage from "@/pages/guidebook";
import RegulationsPage from "@/pages/regulations";
import SignInUpPage from "@/pages/sign-in-up";
import SignUpPage from "@/pages/sign-up";
import AdminLoginPage from "@/pages/admin-login";
import AdminDashboardPage from "@/pages/admin-dashboard";
import InitiativeLeaderPage from "@/pages/initiative-leader";
import BudgetSetupPage from "@/pages/budget-setup";
import UserDashboardPage from "@/pages/user-dashboard";
import UserProfilePage from "@/pages/user-profile";
import UserInitiativePage from "@/pages/user-initiative";
import { UserRoute } from "@/components/UserRoute";
import { CustomCursor } from "@/components/custom-cursor";
import { ThemeProvider } from "@/lib/theme-context";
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
      <Route path="/guidebook" component={GuidebookPage} />
      <Route path="/guidebook/chapter-:num" component={GuidebookPage} />
      <Route path="/regulations" component={RegulationsPage} />
      <Route path="/initiative-leader" component={InitiativeLeaderPage} />
      <Route path="/guidebook/chapter-2/budget-setup" component={BudgetSetupPage} />
      <Route path="/guidebook/chapter-2/budget-setup/slides" component={BudgetSetupPage} />
      <Route path="/budget-setup">{() => <Redirect to="/guidebook/chapter-2/budget-setup" />}</Route>
      <Route path="/budget-setup/slides">{() => <Redirect to="/guidebook/chapter-2/budget-setup/slides" />}</Route>
      {/* User dashboard routes */}
      <Route path="/user">{() => <UserRoute><UserDashboardPage /></UserRoute>}</Route>
      <Route path="/user/profile">{() => <UserRoute><UserProfilePage /></UserRoute>}</Route>
      <Route path="/user/initiative">{() => <UserRoute><UserInitiativePage /></UserRoute>}</Route>
      {/* Removed routes — explicit 404 so /:slug dynamic route doesn't swallow them */}
      <Route path="/sections" component={NotFound} />
      <Route path="/admin" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit-form" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/users" component={AdminDashboardPage} />
      <Route path="/:slug/:subpage" component={Home} />
      <Route path="/:slug" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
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
  );
}

export default App;
