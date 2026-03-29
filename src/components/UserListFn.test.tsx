import { render, screen } from "@testing-library/react";
import { UserList } from "./UserListFn";

describe("UserList Component", () => {
  // テストごとにモックをクリアする設定（推奨）
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("APIから取得したユーザー一覧が表示されること", async () => {
    // fetch をモック化して偽のデータを返すように設定
    const mockUsers = [
      { id: 1, name: "田中太郎" },
      { id: 2, name: "佐藤花子" },
    ];

    // spyOn の代わりに直接 jest.fn() を代入
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockUsers,
    } as Response);

    global.fetch = fetchMock; // グローバルにセット

    // レンダリング
    render(<UserList />);

    // 最初は「読み込み中」が出ていることを確認
    expect(screen.getByText("読み込み中...")).toBeInTheDocument();

    // データが表示されるまで待機
    const userItem = await screen.findByText("田中太郎");

    // 検証
    expect(userItem).toBeInTheDocument();
    expect(screen.getByText("佐藤花子")).toBeInTheDocument();

    // 「読み込み中」が消えたことも確認
    expect(screen.queryByText("読み込み中...")).not.toBeInTheDocument();

    // 必要に応じて呼び出し回数の検証
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("https://api.example.com/users");
  });
});
