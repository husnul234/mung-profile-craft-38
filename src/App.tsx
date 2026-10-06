import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProfile from "./pages/AdminProfile";
import AdminResources from "./pages/AdminResources";
import AdminProducts from "./pages/AdminProducts";
import AdminWorkshops from "./pages/AdminWorkshops";
import AdminTools from "./pages/AdminTools";
import AdminAnalyticsDetails from "./pages/AdminAnalyticsDetails";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AdminServices from "./pages/AdminServices";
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
import GithubRepos from "./pages/GithubRepos";
import AdminGithubRepos from "./pages/AdminGithubRepos";
import PublicSubscription from "./pages/PublicSubscription";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          <Route path="/admin/announcements" element={<AdminAnnouncements />} />
          <Route path="/admin/services" element={<AdminServices />} />
          <Route path="/admin/resources" element={<AdminResources />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/workshops" element={<AdminWorkshops />} />
          <Route path="/admin/tools" element={<AdminTools />} />
          <Route path="/admin/analytics" element={<AdminAnalyticsDetails />} />
          <Route path="/admin/tutorials" element={<AdminTutorials />} />
          <Route path="/admin/members" element={<AdminMembers />} />
          <Route path="/admin/promo-materials" element={<AdminPromoMaterials />} />
          <Route path="/admin/prompts" element={<AdminPrompts />} />
          <Route path="/admin/free-apps" element={<AdminFreeApps />} />
          <Route path="/admin/other-resources" element={<AdminOtherResources />} />
          <Route path="/admin/github-repos" element={<AdminGithubRepos />} />
          <Route path="/bank-prompt" element={<BankPrompt />} />
          <Route path="/bank-prompt/:id" element={<BankPromptDetail />} />
          <Route path="/ai-skills" element={<AiSkills />} />
          <Route path="/ai-skill/:id" element={<AiSkillDetail />} />
          <Route path="/admin/ai-skills" element={<AdminAiSkills />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/free-apps" element={<FreeApps />} />
          <Route path="/other-resources" element={<OtherResources />} />
          <Route path="/github-repos" element={<GithubRepos />} />
          <Route path="/repos" element={<Navigate to="/github-repos" replace />} />
          <Route path="/products" element={<AllProducts />} />
          <Route path="/admin/portfolios" element={<AdminPortfolios />} />
          <Route path="/admin/social-proof" element={<AdminSocialProof />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
          <Route path="/member/register" element={<MemberRegister />} />
          <Route path="/member/login" element={<MemberLogin />} />
          <Route path="/member/dashboard" element={<MemberDashboard />} />
          <Route path="/member/promo-materials" element={<MemberPromoMaterials />} />
          <Route path="/member/material/:id" element={<MemberMaterialDetail />} />
          <Route path="/admin/affiliate-settings" element={<AdminAffiliateSettings />} />
          <Route path="/admin/affiliates" element={<AdminAffiliateMembers />} />
          <Route path="/admin/affiliate-conversions" element={<AdminAffiliateConversions />} />
          <Route path="/admin/affiliate-payouts" element={<AdminAffiliatePayouts />} />
          <Route path="/admin/affiliate-contests" element={<AdminAffiliateContests />} />
          <Route path="/admin/affiliate-external-links" element={<AdminAffiliateExternalLinks />} />
          <Route path="/admin/gemini-api-keys" element={<AdminGeminiApiKeys />} />
          <Route path="/admin/auto-prompt-topics" element={<AdminAutoPromptTopics />} />
          <Route path="/member/affiliate" element={<MemberAffiliate />} />
          <Route path="/member/bonus" element={<MemberBonus />} />
          <Route path="/admin/bonuses" element={<AdminBonuses />} />
          <Route path="/admin/private-classes" element={<AdminPrivateClasses />} />
          <Route path="/admin/private-class-schedule" element={<Navigate to="/admin/private-classes" replace />} />
          <Route path="/admin/private-class-students" element={<Navigate to="/admin/private-classes" replace />} />
          <Route path="/member/private-class" element={<MemberPrivateClass />} />
          <Route path="/admin/lms" element={<AdminLmsCourses />} />
          <Route path="/admin/lms/:courseId" element={<AdminLmsCourseStudio />} />
          <Route path="/admin/lms-students" element={<Navigate to="/admin/members" replace />} />
          <Route path="/kelas" element={<PublicCourses />} />
          <Route path="/kelas/:courseId" element={<PublicCourseDetail />} />
          <Route path="/courses" element={<Navigate to="/kelas" replace />} />
          <Route path="/lms" element={<Navigate to="/kelas" replace />} />
          <Route path="/lms/login" element={<Navigate to="/member/login" replace />} />
          <Route path="/lms/register" element={<Navigate to="/member/register" replace />} />
          <Route path="/member/lms" element={<MemberLms />} />
          <Route path="/member/lms/:courseId" element={<MemberLmsLesson />} />
          <Route path="/member/lms/:courseId/:lessonId" element={<MemberLmsLesson />} />
          <Route path="/member/pages" element={<MemberHtmlPages />} />
          <Route path="/member/pages/:id/edit" element={<MemberHtmlPageEditor />} />
          <Route path="/p/:slug" element={<PublicHtmlPage />} />
          <Route path="/admin/html-pages" element={<AdminHtmlPages />} />
          <Route path="/admin/html-page-limits" element={<AdminHtmlPageLimits />} />
          <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
          <Route path="/member/subscription" element={<MemberSubscription />} />
          <Route path="/subscription" element={<PublicSubscription />} />
          <Route path="/premium" element={<Navigate to="/subscription" replace />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
