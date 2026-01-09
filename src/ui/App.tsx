import React from "react";
import { Route, Switch } from "wouter";
import { Layout } from "./Layout";
import { ClientBooking } from "./pages/ClientBooking";
import { AdminLogin } from "./pages/AdminLogin";
import { AdminDashboard } from "./pages/AdminDashboard";
import { NotFound } from "./pages/NotFound";

export default function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={ClientBooking} />
        <Route path="/admin" component={AdminLogin} />
        <Route path="/admin/painel" component={AdminDashboard} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}
