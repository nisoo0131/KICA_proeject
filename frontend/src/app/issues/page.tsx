"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Person } from "@/components/ui/Avatar";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { ShieldIcon } from "@/components/ui/Icons";
import { useApi } from "@/lib/useApi";
import { formatDate, issueStatus, severity } from "@/lib/labels";
import { PermissionButton } from "@/components/ui/PermissionButton";

interface IssueRow {
  id: string; code: string; title: string; severity: string; status: string; owner: { name: string } | null;
  relatedRequirement: { code: string } | null; relatedScreen: { code: string } | null; createdAt: string;
}

export default function IssueListPage() {
  const { data: issues, loading, error, refetch } = useApi<IssueRow[]>("/api/issues");

  const kpi = useMemo(() => {
    const total = issues?.length ?? 0;
    const open = issues?.filter((i) => i.status !== "DONE").length ?? 0;
    const high = issues?.filter((i) => i.severity === "HIGH" && i.status !== "DONE").length ?? 0;
    const inProgress = issues?.filter((i) => i.status === "IN_PROGRESS").length ?? 0;
    return { total, open, high, inProgress };
  }, [issues]);

  return (
    <>
      <PageHeader
        title="이슈 목록"
        sub="발생한 결함과 이슈의 처리 상태를 관리하세요."
        actions={<PermissionButton permission="issue.write" className="btn btn-primary">+ 이슈 등록</PermissionButton>}
      />

      <div className="stat-mini-row">
        <StatCard label="전체 이슈 수" value={kpi.total} icon={ShieldIcon} />
        <StatCard label="미해결 이슈 수" value={kpi.open} icon={ShieldIcon} emphasis={kpi.open > 0 ? "orange" : "neutral"} />
        <StatCard label="High 이슈 수" value={kpi.high} icon={ShieldIcon} emphasis={kpi.high > 0 ? "red" : "neutral"} />
        <StatCard label="조치중" value={kpi.inProgress} icon={ShieldIcon} />
      </div>

      <div className="card">
        {loading && <div className="card-body"><Skeleton rows={5} /></div>}
        {error && <div className="card-body"><ErrorState message={error} onRetry={refetch} /></div>}
        {issues && (
          issues.length === 0 ? (
            <div className="card-body"><EmptyState title="등록된 이슈가 없어요." /></div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th><th>제목</th><th>관련 화면</th><th>관련 요구사항</th><th>심각도</th><th>상태</th><th>담당자</th><th>등록일</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((i) => (
                    <tr key={i.id}>
                      <td className="row-link">{i.code}</td>
                      <td className="cell-name">{i.title}</td>
                      <td>{i.relatedScreen?.code ?? "-"}</td>
                      <td>{i.relatedRequirement?.code ?? "-"}</td>
                      <td><Badge label={severity[i.severity].label} bucket={severity[i.severity].bucket} /></td>
                      <td><Badge label={issueStatus[i.status].label} bucket={issueStatus[i.status].bucket} /></td>
                      <td>{i.owner && <Person name={i.owner.name} />}</td>
                      <td className="cell-sub">{formatDate(i.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </>
  );
}
