"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Person } from "@/components/ui/Avatar";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { FlaskIcon, ShieldIcon } from "@/components/ui/Icons";
import { useApi } from "@/lib/useApi";
import { testStatus } from "@/lib/labels";
import { PermissionButton } from "@/components/ui/PermissionButton";

interface TestScenarioRow {
  id: string; code: string; title: string; status: string; owner: { name: string } | null;
  relations: { requirement: { code: string } | null; screen: { code: string } | null }[];
  issues: { id: string }[];
}

export default function TestListPage() {
  const { data: scenarios, loading, error, refetch } = useApi<TestScenarioRow[]>("/api/test-scenarios");

  const kpi = useMemo(() => {
    const total = scenarios?.length ?? 0;
    const passed = scenarios?.filter((s) => s.status === "PASSED").length ?? 0;
    const failed = scenarios?.filter((s) => s.status === "FAILED").length ?? 0;
    const notRun = scenarios?.filter((s) => s.status === "NOT_RUN").length ?? 0;
    return { total, successRate: total ? Math.round((passed / total) * 100) : 0, failed, notRun };
  }, [scenarios]);

  return (
    <>
      <PageHeader
        title="테스트 목록"
        sub="테스트 시나리오의 실행 결과와 품질 현황을 확인하세요."
        actions={<PermissionButton permission="test.write" className="btn btn-primary">+ 테스트 결과 등록</PermissionButton>}
      />

      <div className="stat-mini-row">
        <StatCard label="전체 시나리오 수" value={kpi.total} icon={FlaskIcon} />
        <StatCard label="성공률" value={`${kpi.successRate}%`} icon={FlaskIcon} emphasis="blue" />
        <StatCard label="실패 수" value={kpi.failed} icon={ShieldIcon} emphasis={kpi.failed > 0 ? "red" : "neutral"} />
        <StatCard label="미실행 수" value={kpi.notRun} icon={FlaskIcon} />
      </div>

      <div className="card">
        {loading && <div className="card-body"><Skeleton rows={5} /></div>}
        {error && <div className="card-body"><ErrorState message={error} onRetry={refetch} /></div>}
        {scenarios && (
          scenarios.length === 0 ? (
            <div className="card-body"><EmptyState title="등록된 테스트 시나리오가 없어요." /></div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th><th>시나리오명</th><th>관련 요구사항</th><th>관련 화면</th><th>담당자</th><th>상태</th><th>결함 수</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((s) => (
                    <tr key={s.id}>
                      <td className="row-link">{s.code}</td>
                      <td className="cell-name">{s.title}</td>
                      <td>{s.relations.map((r) => r.requirement?.code).filter(Boolean).join(", ") || "-"}</td>
                      <td>{s.relations.map((r) => r.screen?.code).filter(Boolean).join(", ") || "-"}</td>
                      <td>{s.owner && <Person name={s.owner.name} />}</td>
                      <td><Badge label={testStatus[s.status].label} bucket={testStatus[s.status].bucket} /></td>
                      <td>{s.issues.length}</td>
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
