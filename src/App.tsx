import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AdminRoute } from "@/components/auth/AdminRoute";
import { MemberRoute } from "@/components/auth/MemberRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProfile from "./pages/AdminProfile";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AdminServices from "./pages/AdminServices";
import AdminResources from "./pages/AdminResources";
import AdminProducts from "./pages/AdminProducts";
import AdminWorkshops from "./pages/AdminWorkshops";
import AdminTools from "./pages/AdminTools";
import AdminAnalyticsDetails from "./pages/AdminAnalyticsDetails";
import AdminTutorials from "./pages/AdminTutorials";
import AdminMembers from "./pages/AdminMembers";
import AdminPromoMaterials from "./pages/AdminPromoMaterials";
import AdminPrompts from "./pages/AdminPrompts";
import AdminFreeApps from "./pages/AdminFreeApps";
import AdminOtherResources from "./pages/AdminOtherResources";
import AdminPortfolios from "./pages/AdminPortfolios";
import Portfolio from "./pages/Portfolio";
import PortfolioDetail from "./pages/PortfolioDetail";
import BankPrompt from "./pages/BankPrompt";
import BankPromptDetail from "./pages/BankPromptDetail";
import Tutorials from "./pages/Tutorials";
import FreeApps from "./pages/FreeApps";
import OtherResources from "./pages/OtherResources";
import PublicCourses from "./pages/PublicCourses";
import PublicCourseDetail from "./pages/PublicCourseDetail";
import Checkout from "./pages/Checkout";
import AdminOrders from "./pages/AdminOrders";
import AdminPaymentSettings from "./pages/AdminPaymentSettings";
import AdminCoupons from "./pages/AdminCoupons";
import MemberRegister from "./pages/MemberRegister";
import MemberLogin from "./pages/MemberLogin";
import MemberDashboard from "./pages/MemberDashboard";
import MemberPromoMaterials from "./pages/MemberPromoMaterials";
import MemberMaterialDetail from "./pages/MemberMaterialDetail";
import AdminLmsCourses from "./pages/AdminLmsCourses";
import AdminLmsCourseStudio from "./pages/AdminLmsCourseStudio";
import MemberLms from "./pages/MemberLms";
import MemberLmsLesson from "./pages/MemberLmsLesson";
import MemberAffiliate from "./pages/MemberAffiliate";
import AdminAffiliateSettings from "./pages/AdminAffiliateSettings";
import AdminAffiliateMembers from "./pages/AdminAffiliateMembers";
import AdminAffiliateConversions from "./pages/AdminAffiliateConversions";
import AdminAffiliatePayouts from "./pages/AdminAffiliatePayouts";
import AdminSocialProof from "./pages/AdminSocialProof";
import AdminAffiliateContests from "./pages/AdminAffiliateContests";
import AllProducts from "./pages/AllProducts";
import MemberBonus from "./pages/MemberBonus";
import AdminBonuses from "./pages/AdminBonuses";
import AdminPackages from "./pages/AdminPackages";
import MemberPackages from "./pages/MemberPackages";
import MemberPackageDetail from "./pages/MemberPackageDetail";
import PublicPackage from "./pages/PublicPackage";
import AdminPrivateClasses from "./pages/AdminPrivateClasses";
import MemberPrivateClass from "./pages/MemberPrivateClass";
import AdminAffiliateExternalLinks from "./pages/AdminAffiliateExternalLinks";
import AdminGeminiApiKeys from "./pages/AdminGeminiApiKeys";
import AdminAutoPromptTopics from "./pages/AdminAutoPromptTopics";
import AdminAiSkills from "./pages/AdminAiSkills";
import AiSkills from "./pages/AiSkills";
import AiSkillDetail from "./pages/AiSkillDetail";
import MemberHtmlPages from "./pages/MemberHtmlPages";
import MemberHtmlPageEditor from "./pages/MemberHtmlPageEditor";
import PublicHtmlPage from "./pages/PublicHtmlPage";
import AdminHtmlPageLimits from "./pages/AdminHtmlPageLimits";
import AdminHtmlPages from "./pages/AdminHtmlPages";
import AdminSubscriptions from "./pages/AdminSubscriptions";
import MemberSubscription from "./pages/MemberSubscription";
import MemberSettings from "./pages/MemberSettings";
import GithubRepos from "./pages/GithubRepos";
import AdminGithubRepos from "./pages/AdminGithubRepos";
import PublicSubscription from "./pages/PublicSubscription";
import AdminSocialLocker from "./pages/AdminSocialLocker";
import { SocialLockerProvider } from "@/components/SocialLockerProvider";
import { useTheme } from "@/hooks/useTheme";

const queryClient = new QueryClient();

function ThemeInitializer() {
  useTheme();
  return null;
}

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SocialLockerProvider>
          <ThemeInitializer />
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Routes (Deny by default) */}
              <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/profile" element={<AdminRoute><AdminProfile /></AdminRoute>} />
              <Route path="/admin/announcements" element={<AdminRoute><AdminAnnouncements /></AdminRoute>} />
              <Route path="/admin/services" element={<AdminRoute><AdminServices /></AdminRoute>} />
              <Route path="/admin/resources" element={<AdminRoute><AdminResources /></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
              <Route path="/admin/workshops" element={<AdminRoute><AdminWorkshops /></AdminRoute>} />
              <Route path="/admin/tools" element={<AdminRoute><AdminTools /></AdminRoute>} />
              <Route path="/admin/analytics" element={<AdminRoute><AdminAnalyticsDetails /></AdminRoute>} />
              <Route path="/admin/tutorials" element={<AdminRoute><AdminTutorials /></AdminRoute>} />
              <Route path="/admin/members" element={<AdminRoute><AdminMembers /></AdminRoute>} />
              <Route path="/admin/promo-materials" element={<AdminRoute><AdminPromoMaterials /></AdminRoute>} />
              <Route path="/admin/prompts" element={<AdminRoute><AdminPrompts /></AdminRoute>} />
              <Route path="/admin/free-apps" element={<AdminRoute><AdminFreeApps /></AdminRoute>} />
              <Route path="/admin/other-resources" element={<AdminRoute><AdminOtherResources /></AdminRoute>} />
              <Route path="/admin/github-repos" element={<AdminRoute><AdminGithubRepos /></AdminRoute>} />
              <Route path="/admin/ai-skills" element={<AdminRoute><AdminAiSkills /></AdminRoute>} />
              <Route path="/admin/portfolios" element={<AdminRoute><AdminPortfolios /></AdminRoute>} />
              <Route path="/admin/social-proof" element={<AdminRoute><AdminSocialProof /></AdminRoute>} />
              <Route path="/admin/social-locker" element={<AdminRoute><AdminSocialLocker /></AdminRoute>} />
              <Route path="/admin/affiliate-settings" element={<AdminRoute><AdminAffiliateSettings /></AdminRoute>} />
              <Route path="/admin/affiliates" element={<AdminRoute><AdminAffiliateMembers /></AdminRoute>} />
              <Route path="/admin/affiliate-conversions" element={<AdminRoute><AdminAffiliateConversions /></AdminRoute>} />
              <Route path="/admin/affiliate-payouts" element={<AdminRoute><AdminAffiliatePayouts /></AdminRoute>} />
              <Route path="/admin/affiliate-contests" element={<AdminRoute><AdminAffiliateContests /></AdminRoute>} />
              <Route path="/admin/affiliate-external-links" element={<AdminRoute><AdminAffiliateExternalLinks /></AdminRoute>} />
              <Route path="/admin/gemini-api-keys" element={<AdminRoute><AdminGeminiApiKeys /></AdminRoute>} />
              <Route path="/admin/auto-prompt-topics" element={<AdminRoute><AdminAutoPromptTopics /></AdminRoute>} />
              <Route path="/admin/bonuses" element={<AdminRoute><AdminBonuses /></AdminRoute>} />
              <Route path="/admin/packages" element={<AdminRoute><AdminPackages /></AdminRoute>} />
              <Route path="/admin/private-classes" element={<AdminRoute><AdminPrivateClasses /></AdminRoute>} />
              <Route path="/admin/private-class-schedule" element={<Navigate to="/admin/private-classes" replace />} />
              <Route path="/admin/private-class-students" element={<Navigate to="/admin/private-classes" replace />} />
              <Route path="/admin/lms" element={<AdminRoute><AdminLmsCourses /></AdminRoute>} />
              <Route path="/admin/lms/:courseId" element={<AdminRoute><AdminLmsCourseStudio /></AdminRoute>} />
              <Route path="/admin/lms-students" element={<Navigate to="/admin/members" replace />} />
              <Route path="/admin/html-pages" element={<AdminRoute><AdminHtmlPages /></AdminRoute>} />
              <Route path="/admin/html-pages/:id/edit" element={<AdminRoute><MemberHtmlPageEditor /></AdminRoute>} />
              <Route path="/admin/html-page-limits" element={<AdminRoute><AdminHtmlPageLimits /></AdminRoute>} />
              <Route path="/admin/subscriptions" element={<AdminRoute><AdminSubscriptions /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
              <Route path="/admin/coupons" element={<AdminRoute><AdminCoupons /></AdminRoute>} />
              <Route path="/admin/payment-settings" element={<AdminRoute><AdminPaymentSettings /></AdminRoute>} />

              {/* Public Content Routes */}
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/bank-prompt" element={<BankPrompt />} />
              <Route path="/bank-prompt/:id" element={<BankPromptDetail />} />
              <Route path="/ai-skills" element={<AiSkills />} />
              <Route path="/ai-skill/:id" element={<AiSkillDetail />} />
              <Route path="/tutorials" element={<Tutorials />} />
              <Route path="/free-apps" element={<FreeApps />} />
              <Route path="/other-resources" element={<OtherResources />} />
              <Route path="/github-repos" element={<GithubRepos />} />
              <Route path="/repos" element={<Navigate to="/github-repos" replace />} />
              <Route path="/products" element={<AllProducts />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
              <Route path="/kelas" element={<PublicCourses />} />
              <Route path="/kelas/:courseId" element={<PublicCourseDetail />} />
              <Route path="/paket/:slug" element={<PublicPackage />} />
              <Route path="/courses" element={<Navigate to="/kelas" replace />} />
              <Route path="/lms" element={<Navigate to="/kelas" replace />} />
              <Route path="/lms/login" element={<Navigate to="/member/login" replace />} />
              <Route path="/lms/register" element={<Navigate to="/member/register" replace />} />
              <Route path="/subscription" element={<PublicSubscription />} />
              <Route path="/premium" element={<Navigate to="/subscription" replace />} />
              <Route path="/p/:slug" element={<PublicHtmlPage />} />

              {/* Member Auth Routes */}
              <Route path="/member/register" element={<MemberRegister />} />
              <Route path="/member/login" element={<MemberLogin />} />

              {/* Protected Member Routes (Deny by default) */}
              <Route path="/member/dashboard" element={<MemberRoute><MemberDashboard /></MemberRoute>} />
              <Route path="/member/promo-materials" element={<MemberRoute><MemberPromoMaterials /></MemberRoute>} />
              <Route path="/member/material/:id" element={<MemberRoute><MemberMaterialDetail /></MemberRoute>} />
              <Route path="/member/affiliate" element={<MemberRoute><MemberAffiliate /></MemberRoute>} />
              <Route path="/member/bonus" element={<MemberRoute><MemberBonus /></MemberRoute>} />
              <Route path="/member/packages" element={<MemberRoute><MemberPackages /></MemberRoute>} />
              <Route path="/member/packages/:id" element={<MemberRoute><MemberPackageDetail /></MemberRoute>} />
              <Route path="/member/private-class" element={<MemberRoute><MemberPrivateClass /></MemberRoute>} />
              <Route path="/member/lms" element={<MemberRoute><MemberLms /></MemberRoute>} />
              <Route path="/member/lms/preview/:courseId" element={<MemberRoute><PublicCourseDetail variant="member" /></MemberRoute>} />
              <Route path="/member/lms/:courseId" element={<MemberRoute><MemberLmsLesson /></MemberRoute>} />
              <Route path="/member/lms/:courseId/:lessonId" element={<MemberRoute><MemberLmsLesson /></MemberRoute>} />
              <Route path="/member/pages" element={<MemberRoute><MemberHtmlPages /></MemberRoute>} />
              <Route path="/member/pages/:id/edit" element={<MemberRoute><MemberHtmlPageEditor /></MemberRoute>} />
              <Route path="/member/subscription" element={<MemberRoute><MemberSubscription /></MemberRoute>} />
              <Route path="/member/settings" element={<MemberRoute><MemberSettings /></MemberRoute>} />

              {/* Public Dynamic HTML Page (Root-level slug: pakhusnul.id/:slug) */}
              <Route path="/:slug" element={<PublicHtmlPage />} />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </SocialLockerProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
