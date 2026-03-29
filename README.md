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

