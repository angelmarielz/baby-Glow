import Link from "next/link";
import { requireFamily } from "@/lib/family";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShareLinkBox } from "@/components/family/share-link";
import { renameFamily, addMember, removeMember } from "./actions";
import { formatDateZh } from "@/lib/date-utils";

interface PageProps {
  params: Promise<{ token: string }>;
}

export const metadata = { title: "家庭設定" };

export default async function FamilySettingsPage({ params }: PageProps) {
  const { token } = await params;
  const family = await requireFamily(token);

  const rename = async (formData: FormData) => {
    "use server";
    await renameFamily(token, formData);
  };
  const add = async (formData: FormData) => {
    "use server";
    await addMember(token, formData);
  };
  const remove = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await removeMember(token, id);
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="settings">
      <header className="mb-8">
        <p className="eyebrow">SETTINGS · 家庭設定</p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-2">家庭設定</h1>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <p className="eyebrow text-[10px]">FAMILY · 基本資料</p>
          <h2 className="font-serif text-xl mt-1 mb-4">家庭名稱</h2>
          <form action={rename} className="space-y-3">
            <Field label="名稱">
              <Input
                name="familyName"
                required
                defaultValue={family.name}
                maxLength={30}
              />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                儲存
              </Button>
            </div>
          </form>
          <p className="text-[11px] text-ink-mute mt-4 pt-3 border-t border-line-soft">
            家庭建立於 {formatDateZh(family.createdAt)}
          </p>
        </Card>

        <Card>
          <p className="eyebrow text-[10px]">SHARE · 邀請家人</p>
          <h2 className="font-serif text-xl mt-1 mb-1">分享編輯連結</h2>
          <p className="text-sm text-ink-soft mb-3 leading-relaxed">
            複製下方連結傳給家人 — 點開即可一起紀錄寶寶的成長與籌備活動。
          </p>
          <ShareLinkBox path={`/f/${token}`} />
          <p className="text-[11px] text-ink-mute mt-3 leading-relaxed">
            ⚠️ 此連結含密鑰，等同於編輯權限 — 請只分享給家人，
            不要貼到公開社群。日後我們會加入角色分級與密碼鎖。
          </p>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <p className="eyebrow text-[10px]">MEMBERS · 家庭成員</p>
              <h2 className="font-serif text-xl mt-1">家人列表</h2>
            </div>
            <span className="text-xs text-ink-soft">{family.members.length} 位</span>
          </div>
          <p className="text-sm text-ink-soft mb-4 leading-relaxed">
            這裡的成員只是「標籤」，方便在活動中指派待辦時挑選。實際的編輯權限以分享連結為準。
          </p>

          {family.members.length === 0 ? (
            <p className="text-sm text-ink-soft py-4 text-center">
              還沒有新增家人。
            </p>
          ) : (
            <ul className="mb-5">
              {family.members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-line-soft last:border-b-0"
                >
                  <div>
                    <p className="text-sm text-ink">
                      {m.name}
                      {m.relation && (
                        <span className="text-ink-soft"> · {m.relation}</span>
                      )}
                    </p>
                    <p className="text-[11px] text-ink-mute mt-0.5">
                      {roleLabel(m.role)} · 加入於 {formatDateZh(m.createdAt)}
                    </p>
                  </div>
                  <form action={remove}>
                    <input type="hidden" name="id" value={m.id} />
                    <button
                      type="submit"
                      className="text-[11px] text-ink-mute hover:text-red-600"
                    >
                      移除
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <form action={add} className="grid sm:grid-cols-4 gap-2">
            <Input name="name" placeholder="姓名" required maxLength={20} />
            <Input name="relation" placeholder="關係（例：阿嬤）" maxLength={20} />
            <Select name="role" defaultValue="member">
              <option value="admin">管理者</option>
              <option value="member">一般成員</option>
              <option value="viewer">唯讀</option>
            </Select>
            <Button type="submit" size="sm">
              + 新增家人
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-2 bg-paper-warm">
          <p className="eyebrow text-[10px]">DATA · 資料</p>
          <h2 className="font-serif text-xl mt-1 mb-2">關於你的資料</h2>
          <ul className="text-sm text-ink-soft space-y-1.5 leading-relaxed">
            <li>· 寶寶資料與相片預設私密，僅持有編輯連結的人可看。</li>
            <li>· 本機開發模式：資料儲存於 SQLite（<code className="bg-paper-deep px-1 rounded">prisma/dev.db</code>）。</li>
            <li>· 相片檔案儲存於 <code className="bg-paper-deep px-1 rounded">public/uploads/</code>。</li>
            <li>· 後續會新增「匯出成 PDF 電子相冊」功能。</li>
          </ul>
          <Link
            href="/"
            className="inline-block mt-4 text-xs text-terracotta-deep hover:underline"
          >
            ← 返回平台介紹頁
          </Link>
        </Card>
      </div>
    </FamilyShell>
  );
}

function roleLabel(role: string) {
  switch (role) {
    case "admin":
      return "管理者";
    case "viewer":
      return "唯讀";
    default:
      return "一般成員";
  }
}
