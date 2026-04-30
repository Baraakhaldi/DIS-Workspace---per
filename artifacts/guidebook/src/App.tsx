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
import AdminInitiativeListingPage from "@/pages/admin-initiative-listing";
import AdminInitiativeDetailPage from "@/pages/admin-initiative-detail";
import InitiativeLeaderPage from "@/pages/initiative-leader";
import BudgetSetupPage from "@/pages/budget-setup";
import Chapter22 from "@/pages/chapter-2-2";
import Chapter23 from "@/pages/chapter-2-3";
import Chapter31 from "@/pages/chapter-3-1";
import Chapter32 from "@/pages/chapter-3-2";
import Chapter33 from "@/pages/chapter-3-3";
import Chapter41 from "@/pages/chapter-4-1";
import Chapter42 from "@/pages/chapter-4-2";
import Chapter43 from "@/pages/chapter-4-3";
import Chapter44 from "@/pages/chapter-4-4";
import Chapter51 from "@/pages/chapter-5-1";
import Chapter52 from "@/pages/chapter-5-2";
import Chapter53 from "@/pages/chapter-5-3";
import Chapter54 from "@/pages/chapter-5-4";
import Chapter55 from "@/pages/chapter-5-5";
import Chapter56 from "@/pages/chapter-5-6";
import Chapter57 from "@/pages/chapter-5-7";
import Chapter58 from "@/pages/chapter-5-8";
import UserDashboardPage from "@/pages/user-dashboard";
import UserProfilePage from "@/pages/user-profile";
import UserInitiativePage from "@/pages/user-initiative";
import InitiativeDashboardPage from "@/pages/initiative-dashboard";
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
      <Route path="/guidebook" component={GuidebookPage} />
      <Route path="/guidebook/chapter-:num" component={GuidebookPage} />
      <Route path="/regulations" component={RegulationsPage} />
      <Route path="/initiative-leader" component={InitiativeLeaderPage} />
      <Route path="/guidebook/chapter-2/budget-setup" component={BudgetSetupPage} />
      <Route path="/guidebook/chapter-2/budget-setup/slides" component={BudgetSetupPage} />
      <Route path="/budget-setup">{() => <Redirect to="/guidebook/chapter-2/budget-setup" />}</Route>
      <Route path="/budget-setup/slides">{() => <Redirect to="/guidebook/chapter-2/budget-setup/slides" />}</Route>
      <Route path="/guidebook/chapter-2/roles-responsibilities" component={Chapter22} />
      <Route path="/guidebook/chapter-2/roles-responsibilities/slides" component={Chapter22} />
      <Route path="/guidebook/chapter-2/communication-escalation" component={Chapter23} />
      <Route path="/guidebook/chapter-2/communication-escalation/slides" component={Chapter23} />
      <Route path="/guidebook/chapter-3/vision-to-functions" component={Chapter31} />
      <Route path="/guidebook/chapter-3/vision-to-functions/slides" component={Chapter31} />
      <Route path="/guidebook/chapter-3/cross-functional-teams" component={Chapter32} />
      <Route path="/guidebook/chapter-3/cross-functional-teams/slides" component={Chapter32} />
      <Route path="/guidebook/chapter-3/motivated-leader" component={Chapter33} />
      <Route path="/guidebook/chapter-3/motivated-leader/slides" component={Chapter33} />
      <Route path="/guidebook/chapter-4/project-lifecycle" component={Chapter41} />
      <Route path="/guidebook/chapter-4/project-lifecycle/slides" component={Chapter41} />
      <Route path="/guidebook/chapter-4/deanship-workflow" component={Chapter42} />
      <Route path="/guidebook/chapter-4/deanship-workflow/slides" component={Chapter42} />
      <Route path="/guidebook/chapter-4/workflow-breakdown" component={Chapter43} />
      <Route path="/guidebook/chapter-4/workflow-breakdown/slides" component={Chapter43} />
      <Route path="/guidebook/chapter-4/leadership-development" component={Chapter44} />
      <Route path="/guidebook/chapter-4/leadership-development/slides" component={Chapter44} />
      <Route path="/guidebook/chapter-5/leaders-managers" component={Chapter51} />
      <Route path="/guidebook/chapter-5/leaders-managers/slides" component={Chapter51} />
      <Route path="/guidebook/chapter-5/operations" component={Chapter52} />
      <Route path="/guidebook/chapter-5/operations/slides" component={Chapter52} />
      <Route path="/guidebook/chapter-5/logistics" component={Chapter53} />
      <Route path="/guidebook/chapter-5/logistics/slides" component={Chapter53} />
      <Route path="/guidebook/chapter-5/marketing" component={Chapter54} />
      <Route path="/guidebook/chapter-5/marketing/slides" component={Chapter54} />
      <Route path="/guidebook/chapter-5/public-relations" component={Chapter55} />
      <Route path="/guidebook/chapter-5/public-relations/slides" component={Chapter55} />
      <Route path="/guidebook/chapter-5/technology" component={Chapter56} />
      <Route path="/guidebook/chapter-5/technology/slides" component={Chapter56} />
      <Route path="/guidebook/chapter-5/gala" component={Chapter57} />
      <Route path="/guidebook/chapter-5/gala/slides" component={Chapter57} />
      <Route path="/guidebook/chapter-5/finance-sponsorships" component={Chapter58} />
      <Route path="/guidebook/chapter-5/finance-sponsorships/slides" component={Chapter58} />
      <Route path="/user">{() => <UserRoute><UserDashboardPage /></UserRoute>}</Route>
      <Route path="/user/profile">{() => <UserRoute><UserProfilePage /></UserRoute>}</Route>
      <Route path="/user/initiative">{() => <UserRoute><UserInitiativePage /></UserRoute>}</Route>
      <Route path="/dashboard/:slug">{() => <UserRoute><InitiativeDashboardPage /></UserRoute>}</Route>
      <Route path="/sections" component={NotFound} />
      <Route path="/admin" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/submit-form" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/users" component={AdminDashboardPage} />
      <Route path="/admin/dashboard/initiatives" component={AdminInitiativeListingPage} />
      <Route path="/admin/dashboard/acceptance/:slug" component={AdminInitiativeDetailPage} />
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
