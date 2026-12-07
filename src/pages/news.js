import React from "react";
import { Redirect } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";

function News() {
  // Redirect to blog - news content has been migrated to blog posts
  return <Redirect to={useBaseUrl("/blog/")} />;
}

export default News;
