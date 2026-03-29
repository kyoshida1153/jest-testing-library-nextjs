# Jest + React Testing Library + Next.js でテストコードを書く

## 必要なパッケージ

```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest @testing-library/user-event
```

## テストの実行

```bash
npm test
```

## 学習

### 表示のテスト

```
src\components\Greeting.tsx
src\components\Greeting.test.tsx
```

**「要素の探し方」の優先順位**

React Testing Library では、ユーザーがブラウザを操作する時の感覚に近い方法で要素を探すことが推奨されています。

1. **`getByRole`**: <br>ボタン、見出し、チェックボックスなど「役割」で探す（アクセシビリティ的にも◎）。
2. **`getByText`**: <br>表示されているテキストで探す。
3. **`getByLabelText`**: <br>フォームのラベルで探す。
4. **`getByTestId`**: <br>どうしても探せない場合のみ、HTMLに `data-testid` を付与して探す。

### クリック操作のテスト

```
src\components\Counter.tsx
src\components\Counter.test.tsx
```

**ポイント**

1. **`userEvent.setup()`**: <br>テストの冒頭で呼び出すのが推奨されています。これにより、ブラウザのイベント（`keydown` や `pointerdown` など）が正しい順序で発生するようになります。
2. **`await` の使用**: <br>ユーザーの操作は現実世界と同じように時間がかかる（非同期）ものとして扱われます。`await` を忘れると、カウントが増える前に検証が走ってしまい、テストが失敗するので注意してください。
3. **`screen.getByText` の正規表現**: <br>`/現在のカウント: 0/` のようにスラッシュで囲むと、テキストの一部が一致していれば OK になるので、柔軟なテストが書けます。

### 入力フォームのテスト

```
src\components\InputText.tsx
src\components\InputText.test.tsx
```

**テストの解説とコツ**

- **`getByLabelText`**: <br>`label` タグの `htmlFor` と `input` タグの `id` が正しく紐づいていれば、ラベルの文字列で入力を取得できます。これはアクセシビリティ（スクリーンリーダーなど）の観点からも非常に重要なテストです。
- **`toBeDisabled` / `toBeEnabled`**: <br>「バリデーションが通るまでボタンを押せない」といった仕様をテストするのに便利です。
- **`getByTestId`**: <br>「送信済み: {text}」のような動的な文字列は `getByText` で探しにくい場合があります。その際はコンポーネント側に `data-testid` を付与して狙い撃ちするとテストが安定します。
- **`toHaveValue`**: <br>`input` の中身が期待通りかチェックします。

### 非同期処理のテスト（APIからデータを取得して表示）

**fetch をモック化する方法**

- 【推奨】spyOn を使う
- 【お手軽】jest.fn() を global.fetch に直接代入する

#### spyOn を使う

```
src\components\UserListSpyOn.tsx
src\components\UserListSpyOn.test.tsx
```

**ポイント**

- **`jest.spyOn(global, "fetch")`**:<br> Jest では `global` オブジェクトに対して `spyOn` を使うのがクリーンな書き方です。Vitest なら `vi.stubGlobal` にあたる。
- **型の解決**:<br> TypeScript を使用している場合、`as Response` をつけることで `json` 以外のプロパティ（`ok`, `status` など）が足りないという型エラーを防げます。
- **`afterEach` でのリセット**:<br> `jest.spyOn` を使った場合、他のテストに影響を与えないよう `jest.restoreAllMocks()` で元の状態に戻すのがベストプラクティスです。

<br>

**Next.js なら whatwg-fetch ライブラリが必要**

Next.js のプロジェクトであれば、ブラウザと同じように fetch が使えることを期待するため、テスト環境全体に fetch のポリフィル（補完ライブラリ）を入れるのが一般的です。

```bash
npm install -D whatwg-fetch
```

```ts
// jest.setup.ts
import '@testing-library/jest-dom'
import 'whatwg-fetch' // これを追加
```

これで global.fetch が存在するようになるため、元の jest.spyOn(global, "fetch") という書き方が通るようになります。

#### jest.fn() を global.fetch に直接代入する

```
src\components\UserListFn.tsx
src\components\UserListFn.test.tsx
```

jest.spyOn は対象のプロパティ（今回のケースだと global.fetch）が存在している必要がありますが、存在しない場合は直接関数を代入することで解決できます。

### カスタムフックのテスト

```
src\hooks\useCounter.ts
src\hooks\useCounter.test.ts
```

**ポイント**

1. **`act` 関数の役割**: <br>React の状態更新（`setState` など）を伴う処理をテストで実行する場合、React が「レンダリングが完了した」と確信できるタイミングを合わせる必要があります。`act` で囲むことで、テストランナーに「この中身が終わるまで待ってから次のアサーション（expect）をしてね」と伝える役割があります。
2. **`result.current` の参照**: <br>`const { count } = result.current` のように分割代入で変数に取ってしまうと、その変数は**代入時の値で固定**されてしまいます。常に最新の状態をチェックするために、`expect(result.current.count)...` のように、常に `current` プロパティを経由して参照するのが鉄則です。
